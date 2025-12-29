import subprocess
import threading
import logging
import queue
import re
from typing import Callable, List, Optional, Dict, Any

class ToolExecutor:
    """Handles execution of external security tools with real-time output streaming"""
    
    def __init__(self):
        self.active_processes = {}
        self.lock = threading.Lock()

    def _emit(self, message: str, level: str = "INFO"):
        if level == "ERROR":
            logging.error(message)
        elif level == "WARNING":
            logging.warning(message)
        else:
            logging.info(message)

    def execute(self, tool_name: str, cmd: List[str], task_id: str, capture_output: bool = False):
        """Execute a command and stream output in a background thread"""
        output_buffer = []

        def run_in_thread():
            try:
                self._emit(f"[{tool_name}] Executing: {' '.join(cmd)}", "INFO")
                
                process = subprocess.Popen(
                    cmd,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    text=True,
                    bufsize=1,
                    universal_newlines=True
                )
                
                with self.lock:
                    self.active_processes[task_id] = {
                        "process": process,
                        "tool": tool_name,
                        "status": "RUNNING",
                        "output": output_buffer if capture_output else None,
                        "start_time": datetime.now().isoformat()
                    }
                
                for line in process.stdout:
                    clean_line = line.strip()
                    if clean_line:
                        # Strip ANSI escape codes
                        clean_line = re.sub(r'\x1B(?:[@-Z\\-_]|\[[0-?]*[ -/]*[@-~])', '', clean_line)
                        if capture_output:
                            output_buffer.append(clean_line)
                        self._emit(f"[{tool_name}] {clean_line}", "INFO")
                
                process.wait()
                
                with self.lock:
                    if task_id in self.active_processes:
                        self.active_processes[task_id]["status"] = "COMPLETED" if process.returncode == 0 else "FAILED"
                        self.active_processes[task_id]["returncode"] = process.returncode
                
                if process.returncode == 0:
                    self._emit(f"[{tool_name}] Task completed successfully.", "SUCCESS")
                else:
                    self._emit(f"[{tool_name}] Task exited with code {process.returncode}", "WARNING")
                    
            except FileNotFoundError:
                self._emit(f"[{tool_name}] Error: Binary not found.", "ERROR")
                with self.lock:
                    if task_id in self.active_processes: self.active_processes[task_id]["status"] = "NOT_FOUND"
            except Exception as e:
                self._emit(f"[{tool_name}] Exception during execution: {str(e)}", "ERROR")
                with self.lock:
                    if task_id in self.active_processes: self.active_processes[task_id]["status"] = "EXCEPTION"
            finally:
                # Automatics cleanup if not capturing output
                if not capture_output:
                    with self.lock:
                        if task_id in self.active_processes:
                            del self.active_processes[task_id]

        from datetime import datetime
        thread = threading.Thread(target=run_in_thread, name=f"ToolThread-{task_id}")
        thread.daemon = True
        thread.start()
        return thread, output_buffer

    def get_status(self, task_id: str) -> Optional[Dict[str, Any]]:
        with self.lock:
            if task_id in self.active_processes:
                p_data = self.active_processes[task_id]
                return {
                    "tool": p_data["tool"],
                    "status": p_data["status"],
                    "start_time": p_data.get("start_time"),
                    "returncode": p_data.get("returncode")
                }
        return None

    def stop_task(self, task_id: str) -> bool:
        """Kills a running task with escalating signals."""
        with self.lock:
            if task_id not in self.active_processes:
                return False
            p_data = self.active_processes[task_id]
            process = p_data.get("process")
            
        if process and process.poll() is None:
            try:
                self._emit(f"[*] ToolExecutor: Terminating task {task_id}...", "WARNING")
                process.terminate()
                # Wait up to 5s
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    self._emit(f"[!] ToolExecutor: Task {task_id} stuck. Force killing...", "ERROR")
                    process.kill()
                    process.wait()
                
                with self.lock:
                    if task_id in self.active_processes:
                        self.active_processes[task_id]["status"] = "KILLED"
                return True
            except Exception as e:
                logging.error(f"Error terminating process {task_id}: {e}")
        return False

    @staticmethod
    def sanitize_target(target: str) -> str:
        """
        Sanitizes a target string to prevent shell injection while preserving URL structures.
        
        Args:
            target: The target string (URL, IP, or hostname).
            
        Returns:
            A sanitized string or an empty string if malicious input is detected.
        """
        if not target: return ""
        
        # 1. Strip Whitespace
        target = target.strip()
        
        # 2. Block known shell metacharacters strictly
        # We only allow alphanumeric, dots, hyphens, colons, forward slashes, 
        # question marks, equals, ampersands, underscores, and tildes.
        sanitized = re.sub(r'[^a-zA-Z0-9\.\-\:\/\?\=\&\_\~]', '', target)
        
        # 3. Prevent path traversal or double-extension tricks
        if ".." in sanitized or sanitized.startswith("/"):
            return ""
            
        # 4. Basic protocol validation if it looks like a URL
        if "://" in sanitized:
            if not (sanitized.startswith("http://") or sanitized.startswith("https://")):
                return ""
        
        return sanitized
