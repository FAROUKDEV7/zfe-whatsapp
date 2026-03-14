# Z.F.E WhatsApp Service

A Node.js microservice responsible for sending automated WhatsApp messages for the **Z.F.E Institute Management System**.

This service uses **WhatsApp Web automation** to send notifications to students and parents such as attendance confirmations, payment alerts, and exam updates.

---

## 🚀 Features

- Send automated WhatsApp messages
- Integration with Django backend
- REST API endpoint for sending messages
- Persistent WhatsApp session
- Lightweight microservice architecture

---

## 🏗 Architecture

The WhatsApp service is part of the Z.F.E system architecture:

React Dashboard  
↓  
Django REST API  
↓  
Node.js WhatsApp Service  
↓  
WhatsApp Web

This separation allows better scalability, maintainability, and security.

---

## 📦 Tech Stack

- Node.js
- Express.js
- WhatsApp Web Automation
- REST API

---

## 📂 Project Structure


zfe-whatsapp
│
├── server.js
├── package.json
├── .env.example
└── .gitignore


---

## ⚙️ Installation

Clone the repository:


git clone https://github.com/yourusername/zfe-whatsapp.git


Install dependencies:


npm install


Create a `.env` file based on `.env.example`.

Start the server:


node server.js


---

## 📡 API Endpoint

### Send WhatsApp Message

POST `/send-message`

Request body:


{
"number": "201234567890",
"message": "Your attendance has been recorded successfully."

}


---

## 🔐 Security Notes

Sensitive files are ignored using `.gitignore`:

- WhatsApp sessions
- `.env` files
- `node_modules`

---

## 📌 Related Project

This service is part of:

**Z.F.E Institute Management System**

A complete system for managing:

- Students
- Attendance (Barcode)
- Payments
- Exams
- Online Tests
- Notifications

---

## 👨‍💻 Author

Developed by **Farouk Mohamed & Zeyad Ahmed**"# zfe-whatsapp" 
"# zfe-whatsapp" 
