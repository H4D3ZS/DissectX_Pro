import logging
import json
import os
from pathlib import Path
from flask import Blueprint, request, jsonify, Response
from src.application.hub import hub

reports_bp = Blueprint('reports', __name__)

@reports_bp.route('/api/hexstrike/scans', methods=['GET'])
def list_reports():
    """List all available security scan reports."""
    reports = []
    scans_dir = hub.pentest.scans_dir
    for file_path in scans_dir.glob("*_report.json"):
        try:
            with open(file_path, 'r') as f:
                data = json.load(f)
                reports.append({
                    "id": data.get("task_id", file_path.stem.replace("_report", "")),
                    "target": data.get("target", "Unknown"),
                    "timestamp": data.get("started_at"),
                    "mission_type": data.get("mission_type", "Standard"),
                    "summary": data.get("summary", "")
                })
        except Exception as e:
            logging.error(f"Reports: Failed to parse {file_path}: {e}")
            
    reports.sort(key=lambda x: x.get('timestamp', ''), reverse=True)
    return jsonify(reports)

@reports_bp.route('/api/hexstrike/report/<report_id>', methods=['GET'])
def get_report(report_id: str):
    """Retrieve detailed JSON content for a specific report."""
    report_path = hub.pentest.scans_dir / f"{report_id}_report.json"
    if not report_path.exists():
        return jsonify({'error': 'Report not found'}), 404
    try:
        with open(report_path, 'r') as f:
            return jsonify(json.load(f))
    except Exception as e:
        logging.error(f"Reports: Failed to read report {report_id}: {e}")
        return jsonify({'error': 'Failed to read report'}), 500

@reports_bp.route('/api/hexstrike/report/<report_id>', methods=['DELETE'])
def delete_report(report_id: str):
    """Delete a specific security scan report."""
    report_path = hub.pentest.scans_dir / f"{report_id}_report.json"
    if report_path.exists():
        try:
            report_path.unlink()
            logging.info(f"[*] Reports: Deleted report {report_id}")
            return jsonify({'status': 'deleted', 'id': report_id})
        except Exception as e:
            logging.error(f"Reports: Failed to delete report {report_id}: {e}")
            return jsonify({'error': 'Deletion failed'}), 500
    return jsonify({'error': 'Report not found'}), 404

@reports_bp.route('/api/hexstrike/reports/clear', methods=['POST'])
def clear_reports():
    """Delete all security scan reports."""
    deleted_count = 0
    for file_path in hub.pentest.scans_dir.glob("*_report.json"):
        try:
            file_path.unlink()
            deleted_count += 1
        except Exception as e:
            logging.error(f"Reports: Failed to unlink {file_path}: {e}")
            
    logging.info(f"[*] Reports: Cleared {deleted_count} reports.")
    return jsonify({'status': 'cleared', 'count': deleted_count})

@reports_bp.route('/api/hexstrike/export/<report_id>', methods=['GET'])
def export_markdown(report_id: str):
    """Export a report as Markdown."""
    report_path = hub.pentest.scans_dir / f"{report_id}_report.json"
    if not report_path.exists(): return jsonify({'error': 'Not found'}), 404
    
    try:
        with open(report_path, 'r') as f: report = json.load(f)
        
        md = f"# 🛠️ DissectX Security Audit Report\n\n"
        md += f"**Mission ID:** `{report.get('task_id', report_id)}`  \n"
        md += f"**Target Profile:** `{report.get('target', 'N/A')}`  \n"
        md += f"**Operation Type:** `{report.get('mission_type', 'Standard Assessment')}`  \n"
        md += f"**Timestamp:** `{report.get('started_at', 'Unknown')}`  \n\n"
        md += "## 📝 Executive Summary\n" + report.get('summary', '') + "\n\n"
        
        return Response(md, mimetype="text/markdown", headers={"Content-disposition": f"attachment; filename=report_{report_id}.md"})
    except Exception as e:
        logging.error(f"Reports: Markdown export failed for {report_id}: {e}")
        return jsonify({'error': 'Export failed'}), 500

@reports_bp.route('/api/hexstrike/export/pdf/<report_id>', methods=['GET'])
def export_pdf(report_id: str):
    """Export a report as PDF (Fallbacks to Markdown if PDF libraries are missing)."""
    # For now, we still fallback to MD, but we could implement full PDF here via the service
    return export_markdown(report_id)
