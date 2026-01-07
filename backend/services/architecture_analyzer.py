class ArchitectureAnalyzer:
    """Analyzes architecture and provides recommendations"""
    
    def analyze(self, architecture_data):
        """Generate executive summary and recommendations"""
        
        frontend = architecture_data.get('frontend', {})
        backend = architecture_data.get('backend', {})
        database = architecture_data.get('database', {})
        infrastructure = architecture_data.get('infrastructure', {})
        
        # Calculate metrics
        total_cpu = sum(p.get('cpu', 0) for p in infrastructure.get('processes', []))
        total_memory_mb = sum(p.get('memory', 0) for p in infrastructure.get('processes', [])) / 1024 / 1024
        total_rows = sum(t.get('row_count', 0) for t in database.get('tables', {}).values())
        total_endpoints = backend.get('total_endpoints', 0)
        total_components = frontend.get('total_components', 0)
        
        # Analyze capacity
        capacity = self._analyze_capacity(total_cpu, total_memory_mb, total_rows, infrastructure)
        
        # Find bottlenecks
        bottlenecks = self._find_bottlenecks(total_cpu, total_memory_mb, total_rows, database)
        
        # Generate recommendations
        recommendations = self._generate_recommendations(
            frontend, backend, database, infrastructure, capacity, bottlenecks
        )
        
        # Create executive summary
        summary = self._create_summary(
            total_components, total_endpoints, total_rows, capacity, bottlenecks
        )
        
        return {
            "summary": summary,
            "capacity": capacity,
            "bottlenecks": bottlenecks,
            "recommendations": recommendations,
            "health_score": self._calculate_health_score(total_cpu, total_memory_mb, bottlenecks)
        }
    
    def _analyze_capacity(self, cpu, memory_mb, rows, infrastructure):
        """Estimate current capacity"""
        
        # Rough estimates based on current resources
        concurrent_users = 50  # Base capacity with current setup
        
        # Adjust for CPU
        if cpu < 20:
            concurrent_users = 100
        elif cpu < 50:
            concurrent_users = 50
        else:
            concurrent_users = 20
        
        # Adjust for memory (2GB total assumed)
        if memory_mb < 512:
            memory_limit = 200
        elif memory_mb < 1024:
            memory_limit = 100
        else:
            memory_limit = 50
        
        concurrent_users = min(concurrent_users, memory_limit)
        
        # Daily active users (DAU) estimate
        daily_users = concurrent_users * 20  # Assuming 5% concurrency
        
        return {
            "current_concurrent_users": concurrent_users,
            "estimated_daily_users": daily_users,
            "database_capacity": "10,000 users" if rows < 10000 else "100,000 users",
            "status": "green" if concurrent_users > 50 else "yellow" if concurrent_users > 20 else "red"
        }
    
    def _find_bottlenecks(self, cpu, memory_mb, rows, database):
        """Identify system bottlenecks"""
        bottlenecks = []
        
        if cpu > 70:
            bottlenecks.append({
                "type": "CPU",
                "severity": "high",
                "description": f"CPU usage at {cpu:.1f}% - approaching capacity",
                "impact": "Server will slow down with more users"
            })
        elif cpu > 50:
            bottlenecks.append({
                "type": "CPU",
                "severity": "medium",
                "description": f"CPU usage at {cpu:.1f}% - moderate load",
                "impact": "Can handle current load but limited headroom"
            })
        
        if memory_mb > 1536:  # 75% of 2GB
            bottlenecks.append({
                "type": "Memory",
                "severity": "high",
                "description": f"Memory at {memory_mb:.0f}MB - approaching limit",
                "impact": "May cause crashes or slowdowns"
            })
        elif memory_mb > 1024:
            bottlenecks.append({
                "type": "Memory",
                "severity": "medium",
                "description": f"Memory at {memory_mb:.0f}MB - moderate usage",
                "impact": "Limited room for growth"
            })
        
        # Check database
        if rows > 100000:
            bottlenecks.append({
                "type": "Database",
                "severity": "medium",
                "description": "SQLite with 100K+ rows - consider upgrading",
                "impact": "Queries will slow down as data grows"
            })
        
        # Check if using single server
        bottlenecks.append({
            "type": "Infrastructure",
            "severity": "medium",
            "description": "Single server deployment",
            "impact": "No redundancy - server failure = downtime"
        })
        
        return bottlenecks
    
    def _generate_recommendations(self, frontend, backend, database, infrastructure, capacity, bottlenecks):
        """Generate actionable recommendations"""
        recommendations = []
        
        # Short-term (now - 1 month)
        short_term = []
        
        if capacity['current_concurrent_users'] < 50:
            short_term.append({
                "priority": "High",
                "action": "Optimize backend code",
                "why": "Reduce CPU/Memory usage to handle more users",
                "how": "Add caching, optimize database queries",
                "cost": "$0 (time investment)",
                "impact": "2x capacity increase"
            })
        
        if database.get('total_tables', 0) > 10:
            short_term.append({
                "priority": "Medium",
                "action": "Add database indexes",
                "why": "Speed up common queries as data grows",
                "how": "Index user_id, project_id, created_at columns",
                "cost": "$0",
                "impact": "3-5x faster queries"
            })
        
        short_term.append({
            "priority": "Medium",
            "action": "Set up monitoring",
            "why": "Know when issues happen before users complain",
            "how": "Add error tracking (Sentry) + uptime monitoring",
            "cost": "$0 (free tier)",
            "impact": "Catch 90% of issues proactively"
        })
        
        # Medium-term (1-3 months)
        medium_term = []
        
        if any(b['type'] == 'Infrastructure' for b in bottlenecks):
            medium_term.append({
                "priority": "High",
                "action": "Upgrade to PostgreSQL",
                "why": "Better performance, handles more concurrent users",
                "how": "Migrate from SQLite to managed PostgreSQL",
                "cost": "$30-50/month",
                "impact": "10x concurrent user capacity"
            })
        
        medium_term.append({
            "priority": "High",
            "action": "Add Redis caching",
            "why": "Reduce database load, faster response times",
            "how": "Cache frequently accessed data (user sessions, etc)",
            "cost": "$15-30/month",
            "impact": "50% reduction in database queries"
        })
        
        medium_term.append({
            "priority": "Medium",
            "action": "Implement CDN",
            "why": "Faster frontend loading globally",
            "how": "Use Cloudflare or similar CDN for static assets",
            "cost": "$0-20/month",
            "impact": "2-3x faster page loads worldwide"
        })
        
        # Long-term (3-6 months)
        long_term = []
        
        long_term.append({
            "priority": "High",
            "action": "Add load balancer + multiple servers",
            "why": "Zero downtime, handle traffic spikes",
            "how": "2-3 backend servers behind load balancer",
            "cost": "$100-200/month",
            "impact": "99.9% uptime, 5-10x capacity"
        })
        
        long_term.append({
            "priority": "Medium",
            "action": "Separate frontend from backend servers",
            "why": "Independent scaling, better performance",
            "how": "Deploy frontend to Vercel/Netlify, backend stays on GCP",
            "cost": "$0-50/month",
            "impact": "Faster frontend, easier deployments"
        })
        
        long_term.append({
            "priority": "Low",
            "action": "Implement microservices",
            "why": "Scale different parts independently",
            "how": "Split memory manager, chat, planning into separate services",
            "cost": "$200-500/month",
            "impact": "Handle 100K+ users"
        })
        
        recommendations = {
            "short_term": short_term,
            "medium_term": medium_term,
            "long_term": long_term
        }
        
        return recommendations
    
    def _create_summary(self, components, endpoints, rows, capacity, bottlenecks):
        """Create executive summary"""
        
        health = "Excellent" if len(bottlenecks) == 0 else "Good" if len(bottlenecks) <= 2 else "Needs Attention"
        
        return {
            "health": health,
            "overview": f"Your application has {components} React components, {endpoints} API endpoints, and {rows:,} database records.",
            "current_state": f"Can handle ~{capacity['current_concurrent_users']} concurrent users ({capacity['estimated_daily_users']} daily active users).",
            "next_milestone": "With optimizations, can reach 500 DAU within 1 month.",
            "critical_issues": len([b for b in bottlenecks if b['severity'] == 'high']),
            "warnings": len([b for b in bottlenecks if b['severity'] == 'medium'])
        }
    
    def _calculate_health_score(self, cpu, memory_mb, bottlenecks):
        """Calculate overall health score (0-100)"""
        score = 100
        
        # Deduct for CPU
        if cpu > 70:
            score -= 20
        elif cpu > 50:
            score -= 10
        
        # Deduct for memory
        if memory_mb > 1536:
            score -= 20
        elif memory_mb > 1024:
            score -= 10
        
        # Deduct for bottlenecks
        score -= len([b for b in bottlenecks if b['severity'] == 'high']) * 15
        score -= len([b for b in bottlenecks if b['severity'] == 'medium']) * 5
        
        return max(0, min(100, score))

# Global instance
analyzer = ArchitectureAnalyzer()
