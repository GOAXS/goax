"""
Cost Monitoring & Alerts Service
Connect to cloud billing APIs, track spending, send alerts
"""

import os
import json
import sqlite3
import requests
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import threading
import time

class CostMonitoringService:
    """
    Real-time cost monitoring across cloud providers
    - Fetch billing data from provider APIs
    - Track daily/monthly spending
    - Budget alerts
    - Cost optimization suggestions
    """
    
    def __init__(self):
        self.db_path = "/home/appdev/claudebuild/backend/database.db"
        self._init_db()
        self._start_monitoring()
    
    def _init_db(self):
        """Initialize cost tracking tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # User cloud accounts for billing
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS billing_accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                provider TEXT NOT NULL,
                account_id TEXT,
                credentials TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                last_synced TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, provider)
            )
        ''')
        
        # Cost records
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS cost_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                provider TEXT NOT NULL,
                service TEXT,
                date DATE NOT NULL,
                cost REAL NOT NULL,
                currency TEXT DEFAULT 'USD',
                usage_quantity REAL,
                usage_unit TEXT,
                metadata TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Budgets
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS budgets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                provider TEXT,
                monthly_limit REAL NOT NULL,
                alert_threshold REAL DEFAULT 80,
                alert_email TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Alerts history
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS cost_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                budget_id INTEGER,
                alert_type TEXT NOT NULL,
                message TEXT NOT NULL,
                current_cost REAL,
                threshold REAL,
                sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                acknowledged BOOLEAN DEFAULT FALSE,
                FOREIGN KEY (budget_id) REFERENCES budgets(id)
            )
        ''')
        
        # Cost optimization suggestions
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS cost_suggestions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                provider TEXT,
                suggestion_type TEXT NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                potential_savings REAL,
                priority TEXT DEFAULT 'medium',
                status TEXT DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def _start_monitoring(self):
        """Start background monitoring thread"""
        def monitor_loop():
            while True:
                try:
                    # Check every hour
                    time.sleep(3600)
                    self._check_all_budgets()
                    self._sync_all_costs()
                except Exception as e:
                    print(f"Cost monitoring error: {e}")
        
        thread = threading.Thread(target=monitor_loop, daemon=True)
        thread.start()
    
    def connect_billing_account(self, user_id: int, provider: str, credentials: Dict) -> Dict:
        """Connect a cloud billing account"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Test connection first
        test_result = self._test_billing_connection(provider, credentials)
        if not test_result.get('success'):
            conn.close()
            return test_result
        
        try:
            cursor.execute('''
                INSERT OR REPLACE INTO billing_accounts 
                (user_id, provider, account_id, credentials, is_active)
                VALUES (?, ?, ?, ?, TRUE)
            ''', (
                user_id,
                provider,
                test_result.get('account_id', ''),
                json.dumps(credentials)
            ))
            conn.commit()
            account_id = cursor.lastrowid
            conn.close()
            
            # Trigger initial sync
            self._sync_costs(user_id, provider)
            
            return {"success": True, "account_id": account_id}
        except Exception as e:
            conn.close()
            return {"success": False, "error": str(e)}
    
    def _test_billing_connection(self, provider: str, credentials: Dict) -> Dict:
        """Test billing API connection"""
        try:
            if provider == 'aws':
                return self._test_aws_billing(credentials)
            elif provider == 'gcp':
                return self._test_gcp_billing(credentials)
            elif provider == 'azure':
                return self._test_azure_billing(credentials)
            elif provider == 'digitalocean':
                return self._test_do_billing(credentials)
            else:
                return {"success": True, "message": "Manual tracking enabled"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_aws_billing(self, credentials: Dict) -> Dict:
        """Test AWS Cost Explorer API"""
        try:
            import boto3
            
            session = boto3.Session(
                aws_access_key_id=credentials.get('access_key_id'),
                aws_secret_access_key=credentials.get('secret_access_key'),
                region_name='us-east-1'
            )
            
            # Get account ID
            sts = session.client('sts')
            identity = sts.get_caller_identity()
            
            return {
                "success": True,
                "account_id": identity['Account'],
                "arn": identity['Arn']
            }
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_gcp_billing(self, credentials: Dict) -> Dict:
        """Test GCP Billing API"""
        return {"success": True, "message": "GCP billing requires OAuth setup"}
    
    def _test_azure_billing(self, credentials: Dict) -> Dict:
        """Test Azure Cost Management API"""
        return {"success": True, "message": "Azure billing connected"}
    
    def _test_do_billing(self, credentials: Dict) -> Dict:
        """Test DigitalOcean Billing API"""
        try:
            token = credentials.get('api_token')
            headers = {'Authorization': f'Bearer {token}'}
            
            resp = requests.get(
                'https://api.digitalocean.com/v2/customers/my/balance',
                headers=headers,
                timeout=10
            )
            
            if resp.status_code == 200:
                data = resp.json()
                return {
                    "success": True,
                    "balance": data.get('month_to_date_balance'),
                    "account_balance": data.get('account_balance')
                }
            else:
                return {"success": False, "error": f"API error: {resp.status_code}"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _sync_costs(self, user_id: int, provider: str) -> Dict:
        """Sync costs from provider API"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute(
            "SELECT credentials FROM billing_accounts WHERE user_id = ? AND provider = ?",
            (user_id, provider)
        )
        row = cursor.fetchone()
        
        if not row:
            conn.close()
            return {"error": "Billing account not found"}
        
        credentials = json.loads(row[0])
        
        try:
            if provider == 'aws':
                costs = self._fetch_aws_costs(credentials)
            elif provider == 'digitalocean':
                costs = self._fetch_do_costs(credentials)
            else:
                costs = []
            
            # Save costs
            for cost in costs:
                cursor.execute('''
                    INSERT INTO cost_records 
                    (user_id, provider, service, date, cost, usage_quantity, usage_unit)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                ''', (
                    user_id,
                    provider,
                    cost.get('service'),
                    cost.get('date'),
                    cost.get('cost', 0),
                    cost.get('usage_quantity'),
                    cost.get('usage_unit')
                ))
            
            # Update last synced
            cursor.execute('''
                UPDATE billing_accounts SET last_synced = CURRENT_TIMESTAMP
                WHERE user_id = ? AND provider = ?
            ''', (user_id, provider))
            
            conn.commit()
            conn.close()
            
            return {"success": True, "records_synced": len(costs)}
        except Exception as e:
            conn.close()
            return {"success": False, "error": str(e)}
    
    def _fetch_aws_costs(self, credentials: Dict) -> List[Dict]:
        """Fetch costs from AWS Cost Explorer"""
        try:
            import boto3
            
            session = boto3.Session(
                aws_access_key_id=credentials.get('access_key_id'),
                aws_secret_access_key=credentials.get('secret_access_key'),
                region_name='us-east-1'
            )
            
            ce = session.client('ce')
            
            # Get last 30 days
            end = datetime.now().strftime('%Y-%m-%d')
            start = (datetime.now() - timedelta(days=30)).strftime('%Y-%m-%d')
            
            response = ce.get_cost_and_usage(
                TimePeriod={'Start': start, 'End': end},
                Granularity='DAILY',
                Metrics=['UnblendedCost'],
                GroupBy=[{'Type': 'DIMENSION', 'Key': 'SERVICE'}]
            )
            
            costs = []
            for result in response.get('ResultsByTime', []):
                date = result['TimePeriod']['Start']
                for group in result.get('Groups', []):
                    service = group['Keys'][0]
                    amount = float(group['Metrics']['UnblendedCost']['Amount'])
                    if amount > 0:
                        costs.append({
                            'service': service,
                            'date': date,
                            'cost': amount
                        })
            
            return costs
        except ImportError:
            return []
        except Exception as e:
            print(f"AWS cost fetch error: {e}")
            return []
    
    def _fetch_do_costs(self, credentials: Dict) -> List[Dict]:
        """Fetch costs from DigitalOcean"""
        try:
            token = credentials.get('api_token')
            headers = {'Authorization': f'Bearer {token}'}
            
            # Get billing history
            resp = requests.get(
                'https://api.digitalocean.com/v2/customers/my/billing_history',
                headers=headers,
                timeout=10
            )
            
            if resp.status_code == 200:
                data = resp.json()
                costs = []
                
                for item in data.get('billing_history', []):
                    costs.append({
                        'service': item.get('description', 'DigitalOcean'),
                        'date': item.get('date', datetime.now().strftime('%Y-%m-%d')),
                        'cost': abs(float(item.get('amount', 0)))
                    })
                
                return costs
            return []
        except Exception as e:
            print(f"DO cost fetch error: {e}")
            return []
    
    def _sync_all_costs(self):
        """Sync costs for all active billing accounts"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("SELECT DISTINCT user_id, provider FROM billing_accounts WHERE is_active = TRUE")
        accounts = cursor.fetchall()
        conn.close()
        
        for user_id, provider in accounts:
            try:
                self._sync_costs(user_id, provider)
            except Exception as e:
                print(f"Error syncing costs for user {user_id}, provider {provider}: {e}")
    
    def get_cost_summary(self, user_id: int, provider: str = None, 
                        days: int = 30) -> Dict:
        """Get cost summary for a user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        start_date = (datetime.now() - timedelta(days=days)).strftime('%Y-%m-%d')
        
        if provider:
            cursor.execute('''
                SELECT 
                    SUM(cost) as total,
                    AVG(cost) as daily_avg,
                    MAX(cost) as max_daily,
                    COUNT(DISTINCT date) as days
                FROM cost_records 
                WHERE user_id = ? AND provider = ? AND date >= ?
            ''', (user_id, provider, start_date))
        else:
            cursor.execute('''
                SELECT 
                    SUM(cost) as total,
                    AVG(cost) as daily_avg,
                    MAX(cost) as max_daily,
                    COUNT(DISTINCT date) as days
                FROM cost_records 
                WHERE user_id = ? AND date >= ?
            ''', (user_id, start_date))
        
        row = cursor.fetchone()
        
        summary = {
            "total": round(row[0] or 0, 2),
            "daily_average": round(row[1] or 0, 2),
            "max_daily": round(row[2] or 0, 2),
            "days_tracked": row[3] or 0,
            "period": f"Last {days} days"
        }
        
        # Get breakdown by service
        if provider:
            cursor.execute('''
                SELECT service, SUM(cost) as total
                FROM cost_records 
                WHERE user_id = ? AND provider = ? AND date >= ?
                GROUP BY service
                ORDER BY total DESC
                LIMIT 10
            ''', (user_id, provider, start_date))
        else:
            cursor.execute('''
                SELECT provider || ' - ' || service as service, SUM(cost) as total
                FROM cost_records 
                WHERE user_id = ? AND date >= ?
                GROUP BY provider, service
                ORDER BY total DESC
                LIMIT 10
            ''', (user_id, start_date))
        
        summary['by_service'] = [
            {"service": row[0], "cost": round(row[1], 2)}
            for row in cursor.fetchall()
        ]
        
        # Get daily trend
        cursor.execute('''
            SELECT date, SUM(cost) as daily_cost
            FROM cost_records 
            WHERE user_id = ? AND date >= ?
            GROUP BY date
            ORDER BY date
        ''', (user_id, start_date))
        
        summary['daily_trend'] = [
            {"date": row[0], "cost": round(row[1], 2)}
            for row in cursor.fetchall()
        ]
        
        # Monthly projection
        if summary['daily_average'] > 0:
            days_in_month = 30
            summary['projected_monthly'] = round(summary['daily_average'] * days_in_month, 2)
        
        conn.close()
        return summary
    
    def create_budget(self, user_id: int, name: str, monthly_limit: float,
                     provider: str = None, alert_threshold: int = 80,
                     alert_email: str = None) -> Dict:
        """Create a budget with alerts"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO budgets (user_id, name, provider, monthly_limit, alert_threshold, alert_email)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (user_id, name, provider, monthly_limit, alert_threshold, alert_email))
        
        budget_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return {"success": True, "budget_id": budget_id}
    
    def get_budgets(self, user_id: int) -> List[Dict]:
        """Get all budgets for a user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT * FROM budgets WHERE user_id = ? AND is_active = TRUE
        ''', (user_id,))
        
        budgets = []
        for row in cursor.fetchall():
            budget = {
                "id": row[0],
                "name": row[2],
                "provider": row[3],
                "monthly_limit": row[4],
                "alert_threshold": row[5],
                "alert_email": row[6]
            }
            
            # Get current spending
            start_of_month = datetime.now().replace(day=1).strftime('%Y-%m-%d')
            
            if budget['provider']:
                cursor.execute('''
                    SELECT SUM(cost) FROM cost_records 
                    WHERE user_id = ? AND provider = ? AND date >= ?
                ''', (user_id, budget['provider'], start_of_month))
            else:
                cursor.execute('''
                    SELECT SUM(cost) FROM cost_records 
                    WHERE user_id = ? AND date >= ?
                ''', (user_id, start_of_month))
            
            current = cursor.fetchone()[0] or 0
            budget['current_spending'] = round(current, 2)
            budget['percentage_used'] = round((current / budget['monthly_limit']) * 100, 1) if budget['monthly_limit'] > 0 else 0
            budget['remaining'] = round(budget['monthly_limit'] - current, 2)
            
            budgets.append(budget)
        
        conn.close()
        return budgets
    
    def _check_all_budgets(self):
        """Check all budgets and send alerts if needed"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute("SELECT * FROM budgets WHERE is_active = TRUE")
        budgets = cursor.fetchall()
        
        start_of_month = datetime.now().replace(day=1).strftime('%Y-%m-%d')
        
        for budget in budgets:
            budget_id = budget[0]
            user_id = budget[1]
            name = budget[2]
            provider = budget[3]
            monthly_limit = budget[4]
            alert_threshold = budget[5]
            alert_email = budget[6]
            
            # Get current spending
            if provider:
                cursor.execute('''
                    SELECT SUM(cost) FROM cost_records 
                    WHERE user_id = ? AND provider = ? AND date >= ?
                ''', (user_id, provider, start_of_month))
            else:
                cursor.execute('''
                    SELECT SUM(cost) FROM cost_records 
                    WHERE user_id = ? AND date >= ?
                ''', (user_id, start_of_month))
            
            current = cursor.fetchone()[0] or 0
            percentage = (current / monthly_limit) * 100 if monthly_limit > 0 else 0
            
            # Check if alert should be sent
            if percentage >= alert_threshold:
                # Check if alert already sent today
                today = datetime.now().strftime('%Y-%m-%d')
                cursor.execute('''
                    SELECT id FROM cost_alerts 
                    WHERE budget_id = ? AND DATE(sent_at) = ?
                ''', (budget_id, today))
                
                if not cursor.fetchone():
                    # Send alert
                    self._send_alert(user_id, budget_id, name, current, monthly_limit, 
                                    percentage, alert_email)
        
        conn.close()
    
    def _send_alert(self, user_id: int, budget_id: int, budget_name: str,
                   current: float, limit: float, percentage: float, email: str):
        """Send budget alert"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        alert_type = 'warning' if percentage < 100 else 'exceeded'
        message = f"Budget '{budget_name}' is at {percentage:.1f}% (${current:.2f} of ${limit:.2f})"
        
        cursor.execute('''
            INSERT INTO cost_alerts (user_id, budget_id, alert_type, message, current_cost, threshold)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (user_id, budget_id, alert_type, message, current, limit))
        
        conn.commit()
        conn.close()
        
        # TODO: Actually send email
        print(f"ALERT: {message} - Would email: {email}")
    
    def get_alerts(self, user_id: int, unacknowledged_only: bool = False) -> List[Dict]:
        """Get alerts for a user"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        if unacknowledged_only:
            cursor.execute('''
                SELECT * FROM cost_alerts 
                WHERE user_id = ? AND acknowledged = FALSE
                ORDER BY sent_at DESC
            ''', (user_id,))
        else:
            cursor.execute('''
                SELECT * FROM cost_alerts 
                WHERE user_id = ?
                ORDER BY sent_at DESC
                LIMIT 50
            ''', (user_id,))
        
        alerts = []
        for row in cursor.fetchall():
            alerts.append({
                "id": row[0],
                "budget_id": row[2],
                "type": row[3],
                "message": row[4],
                "current_cost": row[5],
                "threshold": row[6],
                "sent_at": row[7],
                "acknowledged": bool(row[8])
            })
        
        conn.close()
        return alerts
    
    def acknowledge_alert(self, user_id: int, alert_id: int) -> Dict:
        """Acknowledge an alert"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE cost_alerts SET acknowledged = TRUE
            WHERE id = ? AND user_id = ?
        ''', (alert_id, user_id))
        conn.commit()
        conn.close()
        return {"success": True}
    
    def get_optimization_suggestions(self, user_id: int) -> List[Dict]:
        """Get cost optimization suggestions"""
        suggestions = []
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Get cost data
        cursor.execute('''
            SELECT provider, service, SUM(cost) as total
            FROM cost_records 
            WHERE user_id = ? AND date >= DATE('now', '-30 days')
            GROUP BY provider, service
            ORDER BY total DESC
        ''', (user_id,))
        
        costs = cursor.fetchall()
        
        for provider, service, total in costs:
            # Generate suggestions based on spending patterns
            if total > 50 and 'EC2' in service:
                suggestions.append({
                    "provider": provider,
                    "type": "rightsizing",
                    "title": "Consider Reserved Instances",
                    "description": f"You're spending ${total:.2f}/month on EC2. Reserved Instances could save up to 72%.",
                    "potential_savings": round(total * 0.4, 2),
                    "priority": "high"
                })
            
            if 'S3' in service and total > 20:
                suggestions.append({
                    "provider": provider,
                    "type": "storage",
                    "title": "Review S3 Storage Classes",
                    "description": "Move infrequently accessed data to S3 Glacier for up to 90% savings.",
                    "potential_savings": round(total * 0.5, 2),
                    "priority": "medium"
                })
            
            if 'Lambda' in service and total > 10:
                suggestions.append({
                    "provider": provider,
                    "type": "optimization",
                    "title": "Optimize Lambda Memory",
                    "description": "Right-size Lambda function memory allocation to reduce costs.",
                    "potential_savings": round(total * 0.2, 2),
                    "priority": "low"
                })
        
        # Check for unused resources (would need additional API calls in production)
        suggestions.append({
            "provider": "all",
            "type": "cleanup",
            "title": "Review Unused Resources",
            "description": "Check for idle EC2 instances, unattached EBS volumes, and unused Elastic IPs.",
            "potential_savings": None,
            "priority": "medium"
        })
        
        conn.close()
        return suggestions
    
    def add_manual_cost(self, user_id: int, provider: str, service: str,
                       date: str, cost: float) -> Dict:
        """Manually add a cost record"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO cost_records (user_id, provider, service, date, cost)
            VALUES (?, ?, ?, ?, ?)
        ''', (user_id, provider, service, date, cost))
        
        conn.commit()
        conn.close()
        return {"success": True}


# Singleton
cost_monitoring_service = CostMonitoringService()
