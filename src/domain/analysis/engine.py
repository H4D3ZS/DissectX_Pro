"""Unified Analysis Engine for coordinating binary and instruction-level analysis"""
import logging
from typing import List, Dict, Any, Optional

from .binary import BinaryAnalyzer
from .rop import ROPAnalyzer
from .disassembler import CapstoneDisassembler, Syntax
from .orchestrator import PatternAnalyzer
from .architecture import Architecture
from .models import Instruction, CodeBlock

class AnalysisEngine:
    """
    Main entry point for the Analysis domain.
    Orchestrates binary analysis, ROP gadget discovery, and disassembly.
    """
    
    def __init__(self):
        """Initialize the analysis engine and its sub-analyzers"""
        self.binary_analyzer = BinaryAnalyzer()
        self.pattern_analyzer = PatternAnalyzer()
        self.rop_analyzer = None # Initialized per-file
        self.disassembler = None # Initialized per-architecture
        logging.info("[*] AnalysisEngine: Domain logic initialized.")

    def analyze_binary(self, filepath: str) -> Dict[str, Any]:
        """Perform comprehensive analysis on a binary file"""
        if not self.binary_analyzer.is_binary_file(filepath):
            return {"error": "Not a valid binary file"}
            
        results = {
            "metadata": self.binary_analyzer.get_file_type(filepath),
            "strings": self.binary_analyzer.extract_strings(filepath),
            "security_strings": [],
            "api_calls": {},
            "packer": None
        }
        
        results["security_strings"] = self.binary_analyzer.filter_security_strings(results["strings"])
        results["api_calls"] = self.binary_analyzer.detect_api_calls(results["strings"])
        
        # Section analysis
        sections = self.binary_analyzer.detect_pe_sections(filepath)
        results["sections"] = sections
        results["packer"] = self.binary_analyzer.detect_packer(filepath, sections)
        
        return results

    def find_gadgets(self, filepath: str, arch: str = "x86", depth: int = 10) -> List[Any]:
        """Discovers ROP gadgets in the target binary"""
        self.rop_analyzer = ROPAnalyzer(filepath, arch)
        return self.rop_analyzer.find_gadgets(depth=depth)

    def disassemble_raw(self, code: bytes, arch: Architecture, address: int = 0x1000) -> List[Instruction]:
        """Disassembles raw bytes into structured instructions"""
        self.disassembler = CapstoneDisassembler(arch)
        return self.disassembler.disassemble(code, address)

    def analyze_patterns(self, instructions: List[Instruction]) -> List[CodeBlock]:
        """Identifies high-level code constructs from instructions"""
        return self.pattern_analyzer.analyze(instructions)
