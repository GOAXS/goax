"""
GOAX Application Templates
For building SaaS platforms, admin panels, and complex applications
"""

APP_TEMPLATES = {
    "crm": {
        "name": "CRM / Customer Management",
        "description": "Track customers, deals, contacts, and interactions",
        "layout": "sidebar",
        "pages": [
            {"name": "Dashboard", "path": "/", "icon": "LayoutDashboard", "features": ["stats cards", "recent activity", "charts"]},
            {"name": "Contacts", "path": "/contacts", "icon": "Users", "features": ["table", "search", "filters", "add/edit modal"]},
            {"name": "Companies", "path": "/companies", "icon": "Building", "features": ["table", "search", "company details"]},
            {"name": "Deals", "path": "/deals", "icon": "DollarSign", "features": ["kanban board", "pipeline stages", "deal value"]},
            {"name": "Tasks", "path": "/tasks", "icon": "CheckSquare", "features": ["task list", "due dates", "assignees"]},
            {"name": "Reports", "path": "/reports", "icon": "BarChart", "features": ["charts", "date range", "export"]},
            {"name": "Settings", "path": "/settings", "icon": "Settings", "features": ["profile", "team", "integrations"]}
        ],
        "components": ["DataTable", "KanbanBoard", "StatCard", "Modal", "SearchBar", "FilterDropdown", "Avatar", "Badge"],
        "data_models": {
            "Contact": ["id", "name", "email", "phone", "company_id", "status", "created_at"],
            "Company": ["id", "name", "industry", "website", "size", "revenue"],
            "Deal": ["id", "title", "value", "stage", "contact_id", "probability", "close_date"],
            "Task": ["id", "title", "due_date", "assignee_id", "deal_id", "completed"]
        },
        "color_scheme": "blue",
        "key_features": ["Contact management", "Deal pipeline", "Activity tracking", "Reporting"]
    },
    
    "project_manager": {
        "name": "Project Management",
        "description": "Manage projects, tasks, teams, and timelines",
        "layout": "sidebar",
        "pages": [
            {"name": "Dashboard", "path": "/", "icon": "LayoutDashboard", "features": ["project overview", "my tasks", "deadlines"]},
            {"name": "Projects", "path": "/projects", "icon": "Folder", "features": ["project cards", "progress bars", "team avatars"]},
            {"name": "Tasks", "path": "/tasks", "icon": "CheckSquare", "features": ["kanban", "list view", "filters", "subtasks"]},
            {"name": "Calendar", "path": "/calendar", "icon": "Calendar", "features": ["month/week view", "deadlines", "milestones"]},
            {"name": "Team", "path": "/team", "icon": "Users", "features": ["member list", "roles", "workload"]},
            {"name": "Timeline", "path": "/timeline", "icon": "GitBranch", "features": ["gantt chart", "dependencies", "milestones"]},
            {"name": "Files", "path": "/files", "icon": "FileText", "features": ["file browser", "upload", "versions"]},
            {"name": "Settings", "path": "/settings", "icon": "Settings", "features": ["project settings", "notifications", "integrations"]}
        ],
        "components": ["KanbanBoard", "GanttChart", "ProgressBar", "Avatar", "DatePicker", "FileUpload", "CommentThread"],
        "data_models": {
            "Project": ["id", "name", "description", "status", "start_date", "end_date", "owner_id"],
            "Task": ["id", "title", "description", "status", "priority", "project_id", "assignee_id", "due_date", "parent_id"],
            "Milestone": ["id", "name", "date", "project_id"],
            "Comment": ["id", "content", "task_id", "user_id", "created_at"]
        },
        "color_scheme": "purple",
        "key_features": ["Task management", "Team collaboration", "Timeline view", "File sharing"]
    },
    
    "inventory": {
        "name": "Inventory Management",
        "description": "Track products, stock levels, orders, and suppliers",
        "layout": "sidebar",
        "pages": [
            {"name": "Dashboard", "path": "/", "icon": "LayoutDashboard", "features": ["stock alerts", "recent orders", "value summary"]},
            {"name": "Products", "path": "/products", "icon": "Package", "features": ["product table", "categories", "variants", "images"]},
            {"name": "Inventory", "path": "/inventory", "icon": "Warehouse", "features": ["stock levels", "locations", "adjustments"]},
            {"name": "Orders", "path": "/orders", "icon": "ShoppingCart", "features": ["order list", "status tracking", "fulfillment"]},
            {"name": "Suppliers", "path": "/suppliers", "icon": "Truck", "features": ["supplier list", "purchase orders", "lead times"]},
            {"name": "Reports", "path": "/reports", "icon": "BarChart", "features": ["stock reports", "sales analysis", "forecasting"]},
            {"name": "Settings", "path": "/settings", "icon": "Settings", "features": ["warehouses", "categories", "alerts"]}
        ],
        "components": ["DataTable", "StockBadge", "ImageGallery", "QuantityInput", "StatusBadge", "AlertCard"],
        "data_models": {
            "Product": ["id", "sku", "name", "category", "price", "cost", "image_url"],
            "Inventory": ["id", "product_id", "location_id", "quantity", "min_quantity"],
            "Order": ["id", "customer", "status", "total", "items", "created_at"],
            "Supplier": ["id", "name", "contact", "lead_time", "products"]
        },
        "color_scheme": "green",
        "key_features": ["Stock tracking", "Order management", "Low stock alerts", "Supplier management"]
    },
    
    "helpdesk": {
        "name": "Help Desk / Support",
        "description": "Customer support tickets, knowledge base, and chat",
        "layout": "sidebar",
        "pages": [
            {"name": "Dashboard", "path": "/", "icon": "LayoutDashboard", "features": ["ticket stats", "response times", "satisfaction"]},
            {"name": "Tickets", "path": "/tickets", "icon": "Ticket", "features": ["ticket list", "filters", "priority", "assignment"]},
            {"name": "Inbox", "path": "/inbox", "icon": "Inbox", "features": ["email integration", "conversation view", "reply"]},
            {"name": "Knowledge Base", "path": "/kb", "icon": "Book", "features": ["articles", "categories", "search"]},
            {"name": "Customers", "path": "/customers", "icon": "Users", "features": ["customer list", "ticket history", "notes"]},
            {"name": "Reports", "path": "/reports", "icon": "BarChart", "features": ["response times", "resolution rates", "satisfaction"]},
            {"name": "Settings", "path": "/settings", "icon": "Settings", "features": ["team", "canned responses", "SLA"]}
        ],
        "components": ["TicketCard", "ConversationThread", "StatusBadge", "PriorityBadge", "Avatar", "RichTextEditor", "SearchBar"],
        "data_models": {
            "Ticket": ["id", "subject", "description", "status", "priority", "customer_id", "assignee_id", "created_at"],
            "Message": ["id", "ticket_id", "content", "sender_type", "created_at"],
            "Customer": ["id", "name", "email", "company", "tickets_count"],
            "Article": ["id", "title", "content", "category", "views"]
        },
        "color_scheme": "orange",
        "key_features": ["Ticket management", "Email integration", "Knowledge base", "Customer history"]
    },
    
    "analytics": {
        "name": "Analytics Dashboard",
        "description": "Data visualization, metrics, and reporting platform",
        "layout": "sidebar",
        "pages": [
            {"name": "Overview", "path": "/", "icon": "LayoutDashboard", "features": ["KPI cards", "main chart", "quick stats"]},
            {"name": "Traffic", "path": "/traffic", "icon": "Activity", "features": ["visitors chart", "sources", "geography"]},
            {"name": "Conversions", "path": "/conversions", "icon": "Target", "features": ["funnel", "goals", "events"]},
            {"name": "Revenue", "path": "/revenue", "icon": "DollarSign", "features": ["revenue chart", "products", "customers"]},
            {"name": "Reports", "path": "/reports", "icon": "FileText", "features": ["custom reports", "export", "scheduling"]},
            {"name": "Settings", "path": "/settings", "icon": "Settings", "features": ["tracking", "goals", "integrations"]}
        ],
        "components": ["LineChart", "BarChart", "PieChart", "StatCard", "DataTable", "DateRangePicker", "FilterBar"],
        "data_models": {
            "Metric": ["id", "name", "value", "change", "date"],
            "Event": ["id", "name", "category", "value", "timestamp"],
            "Report": ["id", "name", "type", "filters", "schedule"]
        },
        "color_scheme": "cyan",
        "key_features": ["Real-time metrics", "Custom charts", "Data export", "Scheduled reports"]
    },
    
    "elearning": {
        "name": "E-Learning / LMS",
        "description": "Online courses, lessons, quizzes, and progress tracking",
        "layout": "sidebar",
        "pages": [
            {"name": "Dashboard", "path": "/", "icon": "LayoutDashboard", "features": ["enrolled courses", "progress", "achievements"]},
            {"name": "Courses", "path": "/courses", "icon": "BookOpen", "features": ["course catalog", "categories", "enrollment"]},
            {"name": "My Learning", "path": "/learning", "icon": "GraduationCap", "features": ["current courses", "progress bars", "continue"]},
            {"name": "Lessons", "path": "/lessons", "icon": "Play", "features": ["video player", "content", "notes", "discussion"]},
            {"name": "Quizzes", "path": "/quizzes", "icon": "HelpCircle", "features": ["quiz list", "results", "retakes"]},
            {"name": "Certificates", "path": "/certificates", "icon": "Award", "features": ["earned certificates", "download", "share"]},
            {"name": "Profile", "path": "/profile", "icon": "User", "features": ["settings", "achievements", "learning history"]}
        ],
        "components": ["CourseCard", "ProgressBar", "VideoPlayer", "QuizQuestion", "Certificate", "LessonNav", "DiscussionThread"],
        "data_models": {
            "Course": ["id", "title", "description", "instructor", "duration", "level", "price"],
            "Lesson": ["id", "course_id", "title", "type", "content", "duration", "order"],
            "Enrollment": ["id", "user_id", "course_id", "progress", "completed_at"],
            "Quiz": ["id", "lesson_id", "questions", "passing_score"]
        },
        "color_scheme": "indigo",
        "key_features": ["Course management", "Video lessons", "Quizzes", "Progress tracking", "Certificates"]
    },
    
    "booking": {
        "name": "Booking / Scheduling",
        "description": "Appointment booking, calendar management, and reminders",
        "layout": "sidebar",
        "pages": [
            {"name": "Dashboard", "path": "/", "icon": "LayoutDashboard", "features": ["today's appointments", "upcoming", "revenue"]},
            {"name": "Calendar", "path": "/calendar", "icon": "Calendar", "features": ["week/day view", "drag-drop", "availability"]},
            {"name": "Bookings", "path": "/bookings", "icon": "CalendarCheck", "features": ["booking list", "status", "reschedule"]},
            {"name": "Services", "path": "/services", "icon": "Briefcase", "features": ["service list", "pricing", "duration"]},
            {"name": "Customers", "path": "/customers", "icon": "Users", "features": ["customer list", "booking history", "notes"]},
            {"name": "Staff", "path": "/staff", "icon": "UserCheck", "features": ["staff list", "schedules", "availability"]},
            {"name": "Settings", "path": "/settings", "icon": "Settings", "features": ["business hours", "reminders", "booking page"]}
        ],
        "components": ["Calendar", "TimeSlotPicker", "BookingCard", "ServiceCard", "AvailabilityGrid", "ReminderSettings"],
        "data_models": {
            "Service": ["id", "name", "description", "duration", "price", "staff_ids"],
            "Booking": ["id", "service_id", "customer_id", "staff_id", "date", "time", "status"],
            "Staff": ["id", "name", "email", "services", "availability"],
            "Customer": ["id", "name", "email", "phone", "notes"]
        },
        "color_scheme": "teal",
        "key_features": ["Online booking", "Calendar management", "Staff scheduling", "Automated reminders"]
    },
    
    "hr": {
        "name": "HR / Employee Management",
        "description": "Employee directory, time tracking, leave management",
        "layout": "sidebar",
        "pages": [
            {"name": "Dashboard", "path": "/", "icon": "LayoutDashboard", "features": ["headcount", "birthdays", "announcements"]},
            {"name": "Employees", "path": "/employees", "icon": "Users", "features": ["employee directory", "org chart", "search"]},
            {"name": "Time & Attendance", "path": "/time", "icon": "Clock", "features": ["time tracking", "timesheets", "overtime"]},
            {"name": "Leave", "path": "/leave", "icon": "Calendar", "features": ["leave requests", "balances", "calendar"]},
            {"name": "Payroll", "path": "/payroll", "icon": "DollarSign", "features": ["payroll runs", "payslips", "taxes"]},
            {"name": "Recruitment", "path": "/recruitment", "icon": "UserPlus", "features": ["job postings", "applicants", "pipeline"]},
            {"name": "Settings", "path": "/settings", "icon": "Settings", "features": ["departments", "policies", "holidays"]}
        ],
        "components": ["EmployeeCard", "OrgChart", "LeaveCalendar", "TimesheetTable", "ApplicantPipeline", "PayslipCard"],
        "data_models": {
            "Employee": ["id", "name", "email", "department", "position", "manager_id", "start_date"],
            "TimeEntry": ["id", "employee_id", "date", "hours", "project", "notes"],
            "LeaveRequest": ["id", "employee_id", "type", "start_date", "end_date", "status"],
            "JobPosting": ["id", "title", "department", "description", "status"]
        },
        "color_scheme": "emerald",
        "key_features": ["Employee directory", "Time tracking", "Leave management", "Payroll"]
    }
}

def get_app_template(template_name: str) -> dict:
    """Get application template by name"""
    return APP_TEMPLATES.get(template_name.lower(), None)

def detect_app_type(message: str) -> str:
    """Detect what type of application user wants"""
    message_lower = message.lower()
    
    if any(w in message_lower for w in ['crm', 'customer relationship', 'sales pipeline', 'deals', 'leads']):
        return "crm"
    if any(w in message_lower for w in ['project manage', 'task manage', 'kanban', 'trello', 'asana', 'jira']):
        return "project_manager"
    if any(w in message_lower for w in ['inventory', 'stock', 'warehouse', 'products', 'sku']):
        return "inventory"
    if any(w in message_lower for w in ['helpdesk', 'support ticket', 'customer support', 'zendesk']):
        return "helpdesk"
    if any(w in message_lower for w in ['analytics', 'dashboard', 'metrics', 'kpi', 'reporting']):
        return "analytics"
    if any(w in message_lower for w in ['course', 'learning', 'lms', 'education', 'training', 'lessons']):
        return "elearning"
    if any(w in message_lower for w in ['booking', 'appointment', 'scheduling', 'calendar', 'reservation']):
        return "booking"
    if any(w in message_lower for w in ['hr', 'employee', 'payroll', 'leave', 'recruitment', 'staff']):
        return "hr"
    
    return None

def get_app_prompt(template_name: str) -> str:
    """Get detailed prompt for building an application"""
    template = get_app_template(template_name)
    if not template:
        return ""
    
    pages_str = "\\n".join([f"  - {p['name']} ({p['path']}): {', '.join(p['features'])}" for p in template['pages']])
    components_str = ", ".join(template['components'])
    
    return f"""
APPLICATION TYPE: {template['name']}
Description: {template['description']}

LAYOUT: {template['layout']} navigation

PAGES TO BUILD:
{pages_str}

KEY COMPONENTS NEEDED: {components_str}

COLOR SCHEME: {template['color_scheme']} (use Tailwind {template['color_scheme']}-* classes)

DATA MODELS:
{chr(10).join([f"  {name}: {', '.join(fields)}" for name, fields in template['data_models'].items()])}

KEY FEATURES: {', '.join(template['key_features'])}

STRUCTURE GUIDELINES:
- Use sidebar layout with collapsible navigation
- Include user avatar and notifications in header
- Use cards for data display
- Include search and filter functionality
- Add loading states and empty states
- Make it responsive (mobile sidebar becomes hamburger menu)
- Use Lucide React icons (already available)
- Use Tailwind CSS for styling
"""

def list_app_templates() -> list:
    """List all available application templates"""
    return [{"id": k, "name": v["name"], "description": v["description"], "pages": len(v["pages"])} 
            for k, v in APP_TEMPLATES.items()]

# Industry-specific features for custom apps
INDUSTRY_FEATURES = {
    "laboratory": {
        "name": "Laboratory / Scientific",
        "common_pages": ["Dashboard", "Samples", "Tests", "Results", "Equipment", "Reports", "Settings"],
        "features": [
            "Sample tracking with barcodes/QR codes",
            "Test scheduling and workflow",
            "Result entry with validation ranges",
            "Equipment calibration tracking",
            "Quality control charts",
            "Audit trail / chain of custody",
            "PDF report generation",
            "Regulatory compliance (CLIA, CAP)"
        ],
        "data_models": ["Sample", "Test", "Result", "Equipment", "Patient/Client", "Report"],
        "key_components": ["SampleTable", "TestWorkflow", "ResultChart", "CalibrationLog", "QCChart", "AuditLog"],
        "color_scheme": "blue",
        "keywords": ["lab", "laboratory", "sample", "specimen", "test", "analysis", "scientific", "research", "lims"]
    },
    
    "finance": {
        "name": "Finance / Stock Analysis",
        "common_pages": ["Dashboard", "Portfolio", "Watchlist", "Analysis", "Trades", "Alerts", "Reports", "Settings"],
        "features": [
            "Real-time stock quotes",
            "Portfolio tracking with P&L",
            "Technical analysis charts (candlestick, MACD, RSI)",
            "Fundamental data (P/E, EPS, revenue)",
            "Watchlist with price alerts",
            "Trade journal / history",
            "Risk analysis",
            "Sector/industry breakdown"
        ],
        "data_models": ["Stock", "Portfolio", "Position", "Trade", "Alert", "Watchlist"],
        "key_components": ["StockChart", "PortfolioTable", "TradeForm", "AlertCard", "SectorPieChart", "TickerTape"],
        "color_scheme": "emerald",
        "keywords": ["stock", "trading", "finance", "investment", "portfolio", "market", "analysis", "forex", "crypto"]
    },
    
    "testing": {
        "name": "Testing / QA / Experiments",
        "common_pages": ["Dashboard", "Experiments", "Test Cases", "Results", "Comparisons", "Variables", "Reports", "Settings"],
        "features": [
            "Experiment setup with variables",
            "Test case management",
            "A/B testing support",
            "Statistical analysis",
            "Result comparison views",
            "Hypothesis tracking",
            "Data visualization",
            "Export to CSV/Excel"
        ],
        "data_models": ["Experiment", "TestCase", "Variable", "Result", "Hypothesis", "Comparison"],
        "key_components": ["ExperimentBuilder", "VariableForm", "ResultsTable", "ComparisonChart", "StatisticalSummary"],
        "color_scheme": "violet",
        "keywords": ["test", "experiment", "qa", "quality", "a/b", "hypothesis", "variable", "control", "research"]
    },
    
    "manufacturing": {
        "name": "Manufacturing / Production",
        "common_pages": ["Dashboard", "Production", "Work Orders", "Quality", "Equipment", "Inventory", "Reports"],
        "features": [
            "Production scheduling",
            "Work order management",
            "Quality inspection checklists",
            "Equipment maintenance",
            "Bill of materials (BOM)",
            "Batch/lot tracking",
            "Downtime tracking",
            "OEE metrics"
        ],
        "data_models": ["WorkOrder", "Product", "Machine", "QualityCheck", "Batch", "Material"],
        "key_components": ["ProductionSchedule", "WorkOrderCard", "QualityChecklist", "MaintenanceLog", "OEEGauge"],
        "color_scheme": "orange",
        "keywords": ["manufacturing", "production", "factory", "assembly", "quality", "bom", "batch", "machine"]
    },
    
    "logistics": {
        "name": "Logistics / Shipping",
        "common_pages": ["Dashboard", "Shipments", "Tracking", "Routes", "Vehicles", "Drivers", "Reports"],
        "features": [
            "Shipment tracking with status",
            "Route optimization",
            "Vehicle fleet management",
            "Driver assignments",
            "Delivery scheduling",
            "Proof of delivery",
            "Real-time GPS tracking",
            "Delivery notifications"
        ],
        "data_models": ["Shipment", "Route", "Vehicle", "Driver", "Delivery", "Customer"],
        "key_components": ["ShipmentTracker", "RouteMap", "FleetTable", "DeliveryCard", "StatusTimeline"],
        "color_scheme": "cyan",
        "keywords": ["logistics", "shipping", "delivery", "fleet", "tracking", "route", "transport", "courier"]
    },
    
    "real_estate": {
        "name": "Real Estate / Property",
        "common_pages": ["Dashboard", "Properties", "Listings", "Leads", "Showings", "Transactions", "Reports"],
        "features": [
            "Property listings with photos",
            "Lead management",
            "Showing scheduler",
            "Transaction tracking",
            "Commission calculator",
            "Market analysis",
            "Document management",
            "Client portal"
        ],
        "data_models": ["Property", "Listing", "Lead", "Showing", "Transaction", "Agent"],
        "key_components": ["PropertyCard", "ListingGallery", "LeadPipeline", "ShowingCalendar", "TransactionTimeline"],
        "color_scheme": "amber",
        "keywords": ["real estate", "property", "listing", "home", "house", "agent", "broker", "rental", "mls"]
    },
    
    "healthcare": {
        "name": "Healthcare / Medical",
        "common_pages": ["Dashboard", "Patients", "Appointments", "Medical Records", "Prescriptions", "Billing", "Reports"],
        "features": [
            "Patient registration",
            "Appointment scheduling",
            "Electronic health records (EHR)",
            "Prescription management",
            "Lab results integration",
            "Insurance/billing",
            "Clinical notes",
            "HIPAA compliance"
        ],
        "data_models": ["Patient", "Appointment", "MedicalRecord", "Prescription", "Bill", "Provider"],
        "key_components": ["PatientCard", "AppointmentCalendar", "VitalsChart", "PrescriptionList", "BillingTable"],
        "color_scheme": "teal",
        "keywords": ["healthcare", "medical", "patient", "doctor", "clinic", "hospital", "ehr", "appointment", "prescription"]
    },
    
    "legal": {
        "name": "Legal / Case Management",
        "common_pages": ["Dashboard", "Cases", "Clients", "Documents", "Calendar", "Billing", "Reports"],
        "features": [
            "Case management",
            "Client portal",
            "Document management",
            "Court date tracking",
            "Time tracking / billing",
            "Conflict checking",
            "Task management",
            "Statute of limitations tracking"
        ],
        "data_models": ["Case", "Client", "Document", "Event", "TimeEntry", "Invoice"],
        "key_components": ["CaseCard", "ClientInfo", "DocumentList", "CourtCalendar", "TimerWidget", "BillingTable"],
        "color_scheme": "slate",
        "keywords": ["legal", "law", "case", "attorney", "lawyer", "court", "litigation", "contract", "client"]
    },
    
    "restaurant": {
        "name": "Restaurant / Food Service",
        "common_pages": ["Dashboard", "Orders", "Menu", "Tables", "Kitchen", "Inventory", "Reports"],
        "features": [
            "Order management (dine-in, takeout, delivery)",
            "Table management",
            "Kitchen display system",
            "Menu management",
            "Inventory tracking",
            "Staff scheduling",
            "Sales reporting",
            "Customer loyalty"
        ],
        "data_models": ["Order", "MenuItem", "Table", "Reservation", "Ingredient", "Staff"],
        "key_components": ["OrderCard", "TableMap", "KitchenTicket", "MenuEditor", "InventoryAlert", "SalesChart"],
        "color_scheme": "red",
        "keywords": ["restaurant", "food", "menu", "order", "table", "kitchen", "pos", "dining", "delivery"]
    },
    
    "education": {
        "name": "Education / School Management",
        "common_pages": ["Dashboard", "Students", "Classes", "Grades", "Attendance", "Schedule", "Reports"],
        "features": [
            "Student management",
            "Class scheduling",
            "Grade book",
            "Attendance tracking",
            "Assignment management",
            "Parent portal",
            "Report cards",
            "Communication tools"
        ],
        "data_models": ["Student", "Class", "Teacher", "Grade", "Attendance", "Assignment"],
        "key_components": ["StudentCard", "ClassSchedule", "GradeBook", "AttendanceGrid", "AssignmentList", "ReportCard"],
        "color_scheme": "indigo",
        "keywords": ["school", "education", "student", "teacher", "class", "grade", "attendance", "academic"]
    }
}

def detect_industry(message: str) -> dict:
    """Detect industry from message and return features"""
    message_lower = message.lower()
    
    for industry_id, industry in INDUSTRY_FEATURES.items():
        if any(kw in message_lower for kw in industry['keywords']):
            return {"id": industry_id, **industry}
    
    return None

def generate_custom_app_prompt(message: str) -> str:
    """Generate a custom app prompt based on user's description"""
    
    # Try to detect industry
    industry = detect_industry(message)
    
    if industry:
        pages_str = ", ".join(industry['common_pages'])
        features_str = "\\n".join([f"  - {f}" for f in industry['features']])
        models_str = ", ".join(industry['data_models'])
        components_str = ", ".join(industry['key_components'])
        
        return f"""
CUSTOM APPLICATION: {industry['name']}

Based on your request, build a {industry['name']} application with:

RECOMMENDED PAGES: {pages_str}

KEY FEATURES TO INCLUDE:
{features_str}

DATA MODELS: {models_str}

COMPONENTS TO USE: {components_str}

COLOR SCHEME: {industry['color_scheme']} (use Tailwind {industry['color_scheme']}-* classes)

STRUCTURE:
- Use sidebar navigation
- Dashboard should show key metrics and recent activity
- Include search and filter on list pages
- Add forms for data entry
- Include status badges and progress indicators
- Make it responsive
- Use professional design (not playful/cute)
"""
    
    # Generic custom app guidance
    return """
CUSTOM APPLICATION GUIDANCE:

Since this is a specialized application, consider:

1. IDENTIFY CORE ENTITIES - What data will users manage?
2. DEFINE WORKFLOWS - What processes do users follow?
3. DASHBOARD - What key metrics should be visible?
4. LIST VIEWS - What items need to be searchable/filterable?
5. DETAIL VIEWS - What information needs forms/editing?
6. REPORTS - What analytics are needed?

STRUCTURE:
- Sidebar navigation with main sections
- Dashboard with key stats
- Data tables with search/filter
- Forms for data entry
- Charts for visualization
- Settings for configuration

Use professional design with:
- Clean layout
- Consistent spacing
- Clear typography
- Status indicators
- Loading states
"""

def list_industries() -> list:
    """List all industry templates"""
    return [{"id": k, "name": v["name"], "keywords": v["keywords"][:3]} 
            for k, v in INDUSTRY_FEATURES.items()]
