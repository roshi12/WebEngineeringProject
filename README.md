# EduVault – Student Resource Sharing Platform

**EduVault** is a premium, full-stack MERN application designed to centralize academic resources. It allows university students to upload, search, preview, and discuss academic materials in a secure, organized environment.

## 🚀 Tech Stack
- **Frontend:** React.js (Vite), Tailwind CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **File Storage:** Cloudinary API
- **Auth:** JWT (JSON Web Tokens) & Bcrypt.js
- **UX:** React Hot Toast, Lucide Icons

## 🛠️ Core Features (As per Proposal)
- **JWT Authentication:** Secure registration and login system with role-based access.
- **Resource CRUD:** Users can Create (upload), Read (view), Update, and Delete academic resources.
- **Cloudinary Integration:** External API integration for high-performance file hosting.
- **Advanced Search & Filter:** Filter by Subject, Semester, or University using optimized MongoDB Regex queries.
- **Dynamic Dashboard:** A personalized landing page with contribution statistics and recommended files.
- **Resource Preview:** In-app PDF and document viewing with full metadata display.

## 🌟 Advanced Features (Added Beyond Proposal)
To enhance the platform's professional utility and security, the following features were added:

1. **Moderation Queue & Reporting System:** A real-time content flagging system. Users can report inappropriate content, which immediately populates a "Moderation Queue" in the Admin Panel for review/banning.
2. **"My Library" (Bookmarking):** A personalized save-for-later system using MongoDB sub-document relationships.
3. **Bonus Chatbot (EduBot):** A floating AI-style assistant to help users navigate the platform and find resources efficiently.
4. **Live Download Counter:** Real-time tracking of resource popularity using the Express `PATCH` method.
5. **Admin Analytics Dashboard:** A dedicated command center for administrators featuring server health monitoring, storage usage visualization, and platform-wide statistics.
6. **Toast Notification System:** Replaced standard browser alerts with a modern, non-intrusive notification system via `react-hot-toast`.
7. **Role-Based UI:** Dynamic sidebar and page access controls (RBAC) that distinguish between 'Admin' and 'Student' users.
8. **Fully Mobile Responsive:** A custom-built drawer system and adaptive grids ensuring a "Mobile-First" experience across all devices.

## 🔧 Installation
1. **Server:**
   ```bash
   cd server
   npm install
   npm run dev

    Client:
    code Bash

    cd client
    npm install
    npm run dev

📝 Credentials

    Admin Secret Key: eduvault_admin_2024 (Use this during signup to create an admin account).

Developed by: Abdullah Roshaan (21i-1242) & Humair Naseer (22i-2632)