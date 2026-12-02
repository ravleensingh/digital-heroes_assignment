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
- **Brevo** - Transactional email API for OTP and draw notifications
- **Multer** - File uploads
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Nodemon** - Auto-restart for development

## 🚀 Quick Start

### Prerequisites
- Node.js 20.19+ or 22.12+ and npm
- MongoDB database (local or cloud)
- A Brevo account with a transactional-email API key and a verified sender

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url> digital-heroes_assignment
   cd digital-heroes_assignment
   ```

2. **Install dependencies**
   ```bash
   cd server && npm ci
   cd ../client && npm ci
   cd ..
   ```

3. **Configure environment**
   ```bash
   cp -n server/.env.example server/.env
   cp -n client/.env.example client/.env
   ```
   Set `MONGODB_URI`, distinct random `JWT_SECRET` and `JWT_REFRESH_SECRET` values, `BREVO_API_KEY`, and `EMAIL_FROM` in `server/.env`. In Brevo, generate a standard API key (not an MCP key) under **Settings → SMTP & API → API Keys & MCP**; choose restricted access with **Transactional email → All** and leave other resources disabled. The key is shown only once. Add and verify the sender under **Settings → Senders, Domains, IPs → Senders**. A custom domain you own is recommended for authentication and deliverability; free domains such as Gmail cannot be DNS-authenticated. See Brevo's [API key guide](https://help.brevo.com/hc/en-us/articles/40159485019794-Create-and-manage-your-API-keys), [API key permissions](https://help.brevo.com/hc/en-us/articles/40158277171474-About-API-key-permissions), [sender guide](https://help.brevo.com/hc/en-us/articles/208836149-Create-a-new-sender-From-name-and-From-email), and [domain authentication guide](https://help.brevo.com/hc/en-us/articles/12163873383186). Keep `.env` files private and never commit them.
   The example uses local MongoDB; replace `MONGODB_URI` with your MongoDB Atlas connection string if using Atlas. Before running the optional `server/seed.js`, replace its development admin credentials and never use defaults in a public deployment.

4. **Start the application**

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

5. **Access the application**
   - Frontend: http://localhost:5173
   - Backend health check: http://localhost:5000/api/health

The Vite development server proxies `/api` and `/uploads` to the backend. `VITE_API_URL=/api` is the recommended local setting. If port 5173 is occupied, Vite selects another port; set `FRONTEND_URL` to that exact origin if making direct cross-origin API calls.

> **Prototype limitation:** subscription activation and donation totals are simulated. This repository does not integrate Stripe or another payment processor and does not transfer money to charities. The member, charity, and prize-pool figures on the landing page are display copy, not verified platform metrics.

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
   - `VITE_API_URL` - Backend API URL including `/api` (for example, `https://your-backend.example/api`)

### Backend (Railway/Render)
1. Create account on Railway or Render
2. Connect GitHub repository
3. Set environment variables (same as local .env)
4. Deploy

Set `FRONTEND_URL` to the deployed frontend's exact origin. Confirm that the frontend and backend deployment URLs are current before sharing them.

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

No LICENSE file is currently included, so the repository does not specify a license.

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

No LICENSE file is currently included, so the repository does not specify a license.

## 🙏 Acknowledgments

- Built as a full-stack development training assignment
- Inspired by the intersection of sports and charitable giving
- Special thanks to Digital Heroes for the project specification

## 📞 Support

For questions or support, please contact the development team or create an issue in the repository.

---

**Digital Heroes** - Making golf a force for good. ⛳❤️# digital-heroes_assignment
