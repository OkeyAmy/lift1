#!/bin/bash

# Generate Performance Report PDF
# Uses nano-pdf to create professional reports

REPORT_DIR="/home/ubuntu/.openclaw/workspace-main/deals/campaign_performance"
CREATOR_DIR="/home/ubuntu/.openclaw/workspace-main/creators"

echo "=== Generating Performance Report PDF ==="

# Create HTML report
python3 << 'EOF'
import json
import os
from datetime import datetime

# Load campaign performance data
report_file = "/home/ubuntu/.openclaw/workspace-main/deals/campaign_performance/camp_001_20260305_report.json"
with open(report_file, 'r') as f:
    report = json.load(f)

# Load creator profile
creator_file = "/home/ubuntu/.openclaw/workspace-main/creators/test_creator_001/profile.json"
with open(creator_file, 'r') as f:
    creator = json.load(f)

# Generate HTML report
html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Campaign Performance Report</title>
    <style>
        body {{ font-family: Arial, sans-serif; margin: 40px; color: #333; }}
        .header {{ text-align: center; margin-bottom: 30px; }}
        .logo {{ font-size: 24px; font-weight: bold; color: #2c3e50; }}
        .report-title {{ font-size: 20px; margin-top: 10px; }}
        .section {{ margin: 30px 0; }}
        .section-title {{ font-size: 18px; font-weight: bold; color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 5px; }}
        .metrics-grid {{ display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }}
        .metric-card {{ background: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #3498db; }}
        .metric-label {{ font-size: 14px; color: #666; margin-bottom: 5px; }}
        .metric-value {{ font-size: 24px; font-weight: bold; color: #2c3e50; }}
        .sdg-tags {{ display: flex; gap: 10px; flex-wrap: wrap; margin: 15px 0; }}
        .sdg-tag {{ background: #27ae60; color: white; padding: 5px 12px; border-radius: 15px; font-size: 12px; }}
        .insights {{ background: #e8f4f8; padding: 20px; border-radius: 8px; margin: 20px 0; }}
        .footer {{ text-align: center; margin-top: 40px; font-size: 12px; color: #666; }}
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">CreatorLift</div>
        <div class="report-title">Campaign Performance Report</div>
        <div style="margin-top: 10px; color: #666;">
            Generated: {datetime.now().strftime('%B %d, %Y')}
        </div>
    </div>

    <div class="section">
        <div class="section-title">Campaign Overview</div>
        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-label">Campaign ID</div>
                <div class="metric-value">{report['campaign_id']}</div>
            </div>
            <div class="metric-card">
                <div class="metric-label">Creator</div>
                <div class="metric-value">{creator['handle']}</div>
            </div>
            <div class="metric-card">
                <div class="metric-label">Brand</div>
                <div class="metric-value">Pepper Row</div>
            </div>
            <div class="metric-card">
                <div class="metric-label">Report Date</div>
                <div class="metric-value">{datetime.now().strftime('%m/%d/%Y')}</div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">Impact Score</div>
        <div class="metric-card" style="text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
            <div class="metric-label" style="color: rgba(255,255,255,0.8);">Overall Impact Score</div>
            <div class="metric-value" style="color: white; font-size: 48px;">{report['performance_summary']['impact_score']}/100</div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">Performance Metrics</div>
        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-label">Reach</div>
                <div class="metric-value">{report['performance_summary']['reach']:,}</div>
            </div>
            <div class="metric-card">
                <div class="metric-label">Engagement Rate</div>
                <div class="metric-value">{report['performance_summary']['engagement_rate']}%</div>
            </div>
            <div class="metric-card">
                <div class="metric-label">Total Engagements</div>
                <div class="metric-value">{report['performance_summary']['total_engagements']:,}</div>
            </div>
            <div class="metric-card">
                <div class="metric-label">Issue Relevance</div>
                <div class="metric-value">{report['performance_summary']['issue_relevance']:.2f}</div>
            </div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">SDG Alignment</div>
        <div class="sdg-tags">
"""

for sdg in report['sdg_impact']['aligned_goals']:
    html_content += f'            <span class="sdg-tag">{sdg}</span>\n'

html_content += f"""
        </div>
        <div style="margin-top: 15px; padding: 15px; background: #d4edda; border-radius: 5px;">
            <strong>Contribution Score:</strong> {report['sdg_impact']['contribution_score']:.2f}/1.00
        </div>
    </div>

    <div class="section">
        <div class="section-title">Key Insights</div>
        <div class="insights">
"""

for insight in report['key_insights']:
    html_content += f'            <div style="margin: 10px 0;">• {insight}</div>\n'

html_content += f"""
        </div>
    </div>

    <div class="section">
        <div class="section-title">Creator Profile Summary</div>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px;">
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px;">
                <div>
                    <strong>Followers:</strong> {creator['profile_data']['follower_count']:,}
                </div>
                <div>
                    <strong>Engagement Rate:</strong> {creator['engagement_metrics']['engagement_rate']}%
                </div>
                <div>
                    <strong>Niche:</strong> {creator['content_analysis']['primary_niche']}
                </div>
                <div>
                    <strong>Location:</strong> {creator['contact_information']['location']}
                </div>
            </div>
        </div>
    </div>

    <div class="footer">
        <p>CreatorLift Campaign Performance Report</p>
        <p>Generated automatically by CreatorLift Tracker</p>
    </div>
</body>
</html>
"""

# Save HTML report
html_file = f"{REPORT_DIR}/camp_001_20260305_report.html"
with open(html_file, 'w') as f:
    f.write(html_content)

print(f"HTML report generated: {html_file}")

# Convert to PDF if nano-pdf is available
pdf_file = f"{REPORT_DIR}/camp_001_20260305_report.pdf"
try:
    os.system(f"nano-pdf {html_file} {pdf_file} 2>/dev/null")
    if os.path.exists(pdf_file):
        print(f"PDF report generated: {pdf_file}")
    else:
        print("PDF generation skipped (nano-pdf not available)")
except:
    print("PDF generation failed")

print("Report generation complete!")

EOF

echo "Report generation complete!"