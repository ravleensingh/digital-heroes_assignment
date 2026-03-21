# Digital Heroes - Golf Charity Subscription Platform

A modern full-stack web application that combines golf performance tracking with charitable giving. Users subscribe to track their scores, participate in monthly prize draws, and support charities of their choice.

## 🎯 Overview

This platform transforms golf into a force for good by:
- Allowing golfers to track their Stableford scores
- Running monthly prize draws based on score entries
- Enabling users to contribute to verified charities
- Providing comprehensive admin tools for platform management

## ✨ Features

### For Users
- **Secure Authentication**: JWT-based login/signup with email verification
- **Subscription Management**: Monthly and yearly plans with automatic billing simulation
- **Score Tracking**: Enter and manage last 5 golf scores (Stableford format)
- **Monthly Draws**: Automatic entry into prize draws with 5/4/3 number matching
- **Charity Support**: Choose from verified charities and set contribution levels (10-100%)
- **Winner Verification**: Upload proof for prize claims
- **Email Notifications**: Draw results and winner alerts

### For Admins
- **User Management**: View, edit, and manage user accounts
- **Draw Administration**: Configure, simulate, and publish monthly draws
- **Charity Management**: Add and manage charity listings with images and events
- **Winner Oversight**: Review proof submissions and mark payouts
- **Analytics Dashboard**: Track platform metrics and performance

## 🛠 Tech Stack

### Frontend
- **React 19** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Radix UI** - Accessible component primitives
- **Lucide React** - Beautiful icons

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database with Mongoose ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Nodemailer** - Email service
- **Multer** - File uploads
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Nodemon** - Auto-restart for development

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- MongoDB database (local or cloud)
- Gmail account for email notifications (or configure alternative SMTP)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/digitalheroes.git
   cd digitalheroes
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Setup**

   Create `.env` file in server directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/digitalheroes
   JWT_SECRET=your-super-secret-jwt-key
   EMAIL_USER=your-gmail@gmail.com
   EMAIL_PASS=your-app-password
   MONTHLY_AMOUNT=1999
   YEARLY_AMOUNT=19999
   FRONTEND_URL=http://localhost:5173
   ```

5. **Start the application**

   Terminal 1 - Start server:
   ```bash
   cd server
   npm run dev
   ```

   Terminal 2 - Start client:
   ```bash
   cd client
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 📊 Database Schema

### Users
- Authentication and profile information
- Subscription status and billing details
- Score history (rolling 5 scores)
- Charity selection and contribution preferences

### Charities
- Charity profiles with descriptions and images
- Event listings and featured status
- Contribution tracking

### Draws
- Monthly draw configurations
- Prize pool calculations
- Winner records with verification status

### OTP Tokens
- Email verification and password reset tokens

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/forgot-password` - Password reset request

### User Management
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/scores` - Add golf score
- `GET /api/scores` - Get user scores
- `PUT /api/scores/:id` - Update score
- `DELETE /api/scores/:id` - Delete score

### Subscriptions
- `GET /api/subscriptions/plans` - Get subscription plans
- `POST /api/subscriptions/activate` - Activate subscription
- `POST /api/subscriptions/cancel` - Cancel subscription

### Charities
- `GET /api/charities` - List charities
- `GET /api/charities/categories` - Get charity categories
- `POST /api/charities/select` - Select charity for contributions

### Draws
- `GET /api/draws` - Get draw history
- `GET /api/draws/current` - Get current month draw
- `GET /api/draws/published` - Get published draws
- `GET /api/draws/my-participation` - Get user participation

### Winners
- `GET /api/winners/my` - Get user winnings
- `POST /api/winners/submit-proof` - Submit winner proof

### Admin Endpoints
- `GET /api/admin/analytics` - Platform analytics
- `GET /api/admin/users` - User management
- `POST /api/admin/draws/configure` - Configure draw
- `POST /api/admin/draws/simulate` - Simulate draw
- `POST /api/admin/draws/publish` - Publish draw results
- `GET /api/admin/charities` - Charity management
- `GET /api/admin/winners` - Winner management

## 🌐 Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables:
   - `VITE_API_URL` - Backend API URL

### Backend (Railway/Render)
1. Create account on Railway or Render
2. Connect GitHub repository
3. Set environment variables (same as local .env)
4. Deploy

### Database (MongoDB Atlas)
1. Create cluster on MongoDB Atlas
2. Get connection string
3. Update `MONGODB_URI` in environment variables

## 🔒 Security

- Password hashing with bcryptjs
- JWT authentication with refresh tokens
- Rate limiting to prevent abuse
- Input validation and sanitization
- CORS configuration
- Helmet security headers
- File upload restrictions

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

Built for Digital Heroes full-stack development training program.

---

**Digital Heroes** - Transforming golf into a force for good. ⛳❤️

## 📁 Project Structure

```
digitalheroes/
├── client/                 # React frontend
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── api/           # API service functions
│   │   ├── context/       # React context providers
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities and configurations
│   └── package.json
├── server/                 # Express backend
│   ├── src/
│   │   ├── controllers/   # Route handlers
│   │   ├── models/        # MongoDB schemas
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Express middleware
│   │   ├── utils/         # Helper functions
│   │   └── config/        # Configuration files
│   └── package.json
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built as a full-stack development training assignment
- Inspired by the intersection of sports and charitable giving
- Special thanks to Digital Heroes for the project specification

## 📞 Support

For questions or support, please contact the development team or create an issue in the repository.

---

**Digital Heroes** - Making golf a force for good. ⛳❤️# digital-heroes_assignment
