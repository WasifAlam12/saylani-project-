# ReUse — Sell Fair. Donate Direct. Zero Middlemen.

<p align="center">
  <strong>A Community-Powered Reuse & Donation Marketplace</strong>
</p>

<p align="center">
  Built for CodeStorm Karachi · Track: Khidmat · By View Corp
</p>

---

## About ReUse

**ReUse** is a community-focused digital marketplace designed to make second-hand goods more accessible and charitable giving more transparent.

The platform connects individuals who want to sell or donate their pre-loved household items with people who need affordable products and verified NGOs that support communities in need.

Instead of letting useful items go to waste, ReUse gives them a second life through fair-price resale and direct donations.

Our goal is simple:

**Make reuse easier, affordable goods accessible, and charitable giving more direct.**

## The Problem

Many usable household items are discarded while other people struggle to afford essential products.

At the same time:

- People often lack a trusted place to sell used household items at reasonable prices.
- Affordable second-hand products can be difficult to discover.
- Donors may struggle to find organizations that can genuinely benefit from their donations.
- Useful resources are wasted instead of being reused by communities.

## Our Solution

ReUse provides a centralized platform where users can:

1. List household items for resale at fair prices.
2. Offer usable items for donation.
3. Discover affordable second-hand products.
4. Connect with verified NGOs for charitable donations.
5. Manage their listings and account through a personal dashboard.

ReUse focuses on community participation, accessibility, and responsible consumption.

## Core Features

### User Platform

- User registration and authentication.
- Individual and NGO account types.
- Personalized user dashboard.
- Marketplace and product discovery.
- Search and category-based browsing.
- Used-item listings.
- Sale and donation listing types.
- Listing management.
- Saved listings.
- User profile and account settings.
- Responsive interface.

### Admin Platform

- Secure administrator authentication.
- User management.
- Listing moderation.
- Approve and reject listings.
- NGO verification management.
- Donation management.
- Complaint management.
- Sponsored listing management.
- Category management.
- Notifications and activity logs.
- Administrative settings.

### Donation & Community Impact

- Direct donation opportunities.
- NGO registration and verification workflow.
- Community-driven reuse.
- Reduced unnecessary household waste.
- Better access to affordable products.

*Features are subject to implementation and availability in the current application version.*

## How It Works

### For Individuals

1. Create an account.
2. Complete your profile.
3. Browse available products.
4. List an item for sale or donation.
5. Manage your listings.
6. Connect with interested buyers or donation recipients.

### For NGOs

1. Register using an NGO account.
2. Submit organization information.
3. Wait for administrator verification.
4. Access the NGO-related platform features after approval.

### For Administrators

1. Sign in through the secure admin portal.
2. Review submitted listings.
3. Approve or reject listings.
4. Review NGO verification requests.
5. Manage users and platform activities.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Responsive styling |
| Supabase | Backend services |
| PostgreSQL | Database |
| Supabase Auth | Authentication |
| Supabase Storage | Image and file storage |
| Vercel | Deployment |

## Design Philosophy

ReUse uses a clean, modern, and accessible interface.

- Forest green branding.
- Minimal and consistent layouts.
- Responsive desktop and mobile experience.
- Clear navigation.
- Accessible forms and interactive elements.
- Simple workflows without unnecessary complexity.

## Project Structure

```text
src/
├── action/
│   ├── admin/
│   └── auth/
├── app/
│   ├── admin/
│   ├── user/
│   ├── login/
│   ├── register/
│   └── ...
├── components/
│   ├── admin/
│   └── user/
└── lib/
    └── supabase/
```

*The structure above represents the main application areas; individual files may vary as development progresses.*

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- A Supabase project
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd reuse
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```

Use the actual project credentials from your Supabase dashboard.

**Security:** Never expose your Supabase service role key in frontend code or any `NEXT_PUBLIC_` environment variable.

### 4. Configure Supabase

- Create your Supabase project.
- Configure Authentication.
- Set up the required PostgreSQL tables.
- Configure Row Level Security (RLS) policies.
- Configure the required Storage buckets and permissions.
- Assign administrator permissions securely.

### 5. Run the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Security

ReUse uses Supabase authentication and PostgreSQL Row Level Security to protect application data.

Security principles:

- Authenticated user access.
- User-specific profile permissions.
- Protected administrator routes.
- Server-side authorization checks.
- Restricted administrative operations.
- Secure handling of environment variables.

Administrator privileges must be assigned through trusted server-side administrative operations, not through user-editable metadata.

## Project Vision

ReUse aims to encourage a culture where useful products are reused instead of wasted.

We believe that technology can help communities support one another by making affordable goods easier to access and donations easier to coordinate.

Our vision is to build a community where:

- Every usable item has another opportunity.
- Every individual can access affordable products.
- Every donation can reach organizations that need it.
- Every community member can contribute to a more sustainable future.

## Future Scope

Potential improvements include:

- Real-time messaging between users.
- Donation request tracking.
- NGO donation acceptance workflows.
- Advanced marketplace filters.
- Location-based discovery.
- Improved moderation tools.
- Analytics and community impact reporting.
- Secure payment integration.
- Pickup and delivery coordination.

## Hackathon Information

| Detail | Information |
|---|---|
| Project | ReUse |
| Organization | View Corp |
| Event | CodeStorm Karachi |
| Track | Khidmat |
| Category | Social Impact / Community Marketplace |
| Tagline | Sell Fair. Donate Direct. Zero Middlemen. |

## Contributing

Contributions, suggestions, and feedback are welcome.

If you find a bug or have an idea to improve ReUse, feel free to open an issue or submit a pull request.

## License

This project is currently developed as a hackathon project. Licensing terms can be added when the project is prepared for public distribution.

---

<p align="center">
  <strong>ReUse — Give Every Useful Item a Second Life.</strong>
  <br />
  Built with purpose by View Corp.
</p>