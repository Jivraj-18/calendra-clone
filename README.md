# Calendar Application

A modern, feature-rich calendar application built with React/Next.js frontend and Express.js backend, featuring comprehensive event management with support for recurring events, reminders, and guest management.

## 🚀 Features

### Core Features
- **Event Management**: Create, edit, delete, and view events
- **Multiple Calendar Views**: Month, Week, and Day views
- **Recurring Events**: Support for recurring events with RRULE specification
- **Event Details**: Rich event information including descriptions, locations, and attendees
- **Color Coding**: Customizable event colors for better organization
- **All-Day Events**: Support for full-day events
- **Guest Management**: Invite and manage event attendees
- **Reminders**: Configurable event reminders and notifications

### Advanced Features
- **Event Status Management**: Confirmed, tentative, and cancelled events
- **Visibility Controls**: Public and private event settings
- **Time Transparency**: Busy/free time indication
- **Event Recurrence**: Complex recurring patterns with exception handling
- **Database Persistence**: SQLite database with Prisma ORM
- **RESTful API**: Well-structured API endpoints for all operations

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 14.0.0
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Custom components with Lucide React icons
- **Date Handling**: date-fns library

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite with Prisma ORM
- **CORS**: Configured for cross-origin requests
- **Environment**: dotenv for configuration

### Testing & Quality Assurance
- **Unit Tests**: Jest testing framework
- **Integration Tests**: API endpoint testing
- **Load Testing**: Performance and stress testing
- **Git Hooks**: Pre-commit and pre-push validation
- **CI/CD**: GitHub Actions automated testing pipeline

## 📋 Prerequisites

- **Node.js**: Version 18.x or 20.x
- **npm**: Latest version (comes with Node.js)
- **Git**: For version control and hooks

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd scaler_assignment
```

### 2. Setup Git Hooks (Optional but Recommended)
```bash
chmod +x .githooks/setup.sh
./.githooks/setup.sh
```

### 3. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Setup database (choose one option)
npx prisma db push          # Quick setup for development
# OR
npx prisma migrate dev      # For production with migrations

# Start development server
npm run dev
```

The backend will be available at `http://localhost:5000`

### 4. Frontend Setup
```bash
# Open a new terminal window/tab
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
DATABASE_URL="file:./dev.db"
PORT=5000
CLIENT_URL=http://localhost:3000
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## 📊 Database Management

### Prisma Commands
```bash
# Generate Prisma client after schema changes
npx prisma generate

# Push schema changes to database (development)
npx prisma db push

# Create and apply migrations (production)
npx prisma migrate dev

# Open database studio on port 5555
npx prisma studio

# Reset database (caution: deletes all data)
npx prisma db reset
```

## 🧪 Testing

### Running Tests
```bash
cd tests

# Install test dependencies
npm install

# Run all tests
npm test

# Run integration tests only
npm run test:integration

# Run unit tests only
npm run test:unit

# Run load tests
npm run test:load
```

### Test Coverage
- **Unit Tests**: Individual function and component testing
- **Integration Tests**: API endpoint and database interaction testing
- **Load Tests**: Performance and stress testing scenarios

## 📁 Project Structure

```
scaler_assignment/
├── backend/                 # Express.js API server
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── server.js           # Main server file
│   ├── package.json        # Backend dependencies
│   └── .env               # Backend environment variables
├── frontend/               # Next.js React application
│   ├── src/
│   │   ├── app/           # Next.js app router
│   │   ├── components/    # React components
│   │   └── lib/          # Utility functions and API calls
│   ├── package.json      # Frontend dependencies
│   └── .env.local       # Frontend environment variables
├── tests/                 # Test suites and configurations
├── .githooks/            # Git hooks for code quality
├── .github/              # GitHub Actions workflows
└── README.md            # This file
```

## 🔗 API Endpoints

### Events
- `GET /api/events` - Retrieve all events
- `GET /api/events/:id` - Retrieve specific event
- `POST /api/events` - Create new event
- `PUT /api/events/:id` - Update existing event
- `DELETE /api/events/:id` - Delete event

### Query Parameters
- `start`: Filter events from date
- `end`: Filter events to date
- `view`: Calendar view type (month, week, day)

## 🎨 UI Components

### Core Components
- **Calendar**: Main calendar container
- **CalendarHeader**: Navigation and view controls
- **MonthView**: Monthly calendar grid
- **WeekView**: Weekly calendar layout
- **DayView**: Detailed day schedule
- **EventModal**: Event creation and editing
- **Sidebar**: Calendar navigation and controls

## 🚀 Deployment

### Production Build

#### Frontend
```bash
cd frontend
npm run build
npm start
```

#### Backend
```bash
cd backend
npm run start
```

### Environment Setup
Ensure production environment variables are properly configured for database connections and CORS settings.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -m 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Ensure DATABASE_URL is correctly set
   - Run `npx prisma generate` after schema changes

2. **CORS Errors**
   - Verify CLIENT_URL in backend .env matches frontend URL
   - Check CORS configuration in server.js

3. **Port Conflicts**
   - Backend default: 5000
   - Frontend default: 3000
   - Modify PORT in .env if conflicts occur

4. **Node Version Issues**
   - Ensure Node.js 18.x or 20.x is installed
   - Use `node --version` to check current version

s
