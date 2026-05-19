# FormForge Analytics Engine

FormForge Analytics Engine is a modern, high-performance web application designed for creating, sharing, and analyzing forms and surveys. Built with the latest Next.js 15 App Router, it provides a seamless and visually stunning experience for both form creators and respondents.

## 🚀 Key Features

*   **Interactive Form Builder**: Create complex forms with multiple field types (multiple choice, text, rating, slider, dropdown, etc.).
*   **Dynamic Logic**: Built-in field visibility logic based on previous answers.
*   **Beautiful Aesthetics**: Choose from multiple premium themes (`light`, `dark`, `glassmorphism`, `midnight_neon`) with fluid animations powered by Framer Motion.
*   **Real-time Analytics**: Visualize form responses with interactive charts and graphs using Recharts.
*   **Public Sharing**: Easily share forms via unique URLs for respondents to fill out.
*   **Authentication & Role Management**: Secure JWT-based authentication distinguishing between 'instructors' (form creators) and 'students' (respondents).
*   **Responsive Design**: A fully responsive, mobile-friendly interface built with Tailwind CSS.

## 🛠️ Tech Stack

*   **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Database**: [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/)
*   **Animations**: [Framer Motion](https://www.framer.com/motion/)
*   **Charts**: [Recharts](https://recharts.org/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **State Management**: [Zustand](https://zustand-demo.pmnd.rs/)

## ⚙️ Getting Started

### Prerequisites

*   Node.js (v18 or higher)
*   MongoDB instance (local or Atlas)

### Setup Instructions

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd formforge-analytics-engine
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Variables:**
    Ensure you have a `.env` file in the root directory with the following variables:
    ```env
    # MongoDB Connection URI
    MONGODB_URI=mongodb://127.0.0.1:27017/formforge

    # JWT Secret Key for Session Authentication
    JWT_SECRET=your_super_secret_jwt_key

    # App URL for public form sharing links
    NEXT_PUBLIC_APP_URL=http://localhost:3000
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

5.  **Open the Application:**
    Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

*   `src/app`: Next.js App Router pages (Dashboard, Analytics, Builder, Login, etc.) and API routes.
*   `src/components`: Reusable UI components.
*   `src/lib`: Core libraries including database connection (`db.ts`), models (`models/`), and authentication logic (`auth.ts`).

## 🛡️ License

This project is licensed under the MIT License.
