# RFQ Chat Backend

Express.js backend with Socket.IO for real-time messaging between suppliers and buyers in an RFQ (Request for Quotation) system.

## Features

- Real-time messaging using Socket.IO
- Private chat between suppliers and buyers
- Message read status tracking
- Price negotiation support
- Accept/Reject functionality
- MongoDB database with proper indexing
- RESTful API endpoints
- Typing indicators
- Online/offline status

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up MongoDB and update the connection string in `.env`

3. Start the server:
```bash
npm run dev  # Development with nodemon
npm start    # Production
```

## API Endpoints

### Basic Chat Endpoints

#### GET `/api/chat/messages/:supplierId/:rfqNumber/:materialNo`
Get chat messages for a specific RFQ conversation
- Query params: `page`, `limit`

#### POST `/api/chat/messages`
Send a new message
```json
{
  "supplierId": "string",
  "rfqNumber": "string",
  "materialNo": "string",
  "messageContent": "string",
  "senderType": "supplier|buyer",
  "senderId": "string",
  "quotedPrice": "number (optional)",
  "expectedPrice": "number (optional)",
  "bestPrice": "number (optional)"
}
```

#### GET `/api/chat/all`
Get all messages with filtering options for model binding
- Query params: `page`, `limit`, `supplierId`, `rfqNumber`, `materialNo`, `senderType`, `readBySupplier`, `readByBuyer`, `acceptedByBuyer`, `acceptedBySupplier`

### Buyer Endpoints

#### POST `/api/chat/buyer/send-expected-price`
Send expected price by buyer to supplier
```json
{
  "supplierId": "string",
  "rfqNumber": "string", 
  "materialNo": "string",
  "expectedPrice": "number",
  "senderId": "string",
  "messageContent": "string (optional)"
}
```

#### POST `/api/chat/buyer/accept-reject`
Accept/reject offer and mark messages as read by buyer
```json
{
  "supplierId": "string",
  "rfqNumber": "string",
  "materialNo": "string", 
  "accepted": "boolean",
  "senderId": "string",
  "messageContent": "string (optional)"
}
```

#### POST `/api/chat/buyer/send-best-offer`
Send best offer message by buyer
```json
{
  "supplierId": "string",
  "rfqNumber": "string",
  "materialNo": "string",
  "bestPrice": "number", 
  "senderId": "string",
  "messageContent": "string (optional)"
}
```

### Supplier Endpoints

#### POST `/api/chat/supplier/send-best-offer`
Send best offer price by supplier to buyer
```json
{
  "supplierId": "string",
  "rfqNumber": "string",
  "materialNo": "string",
  "bestPrice": "number",
  "senderId": "string", 
  "messageContent": "string (optional)"
}
```

#### POST `/api/chat/supplier/accept-reject`
Accept/reject offer and mark messages as read by supplier
```json
{
  "supplierId": "string",
  "rfqNumber": "string",
  "materialNo": "string",
  "accepted": "boolean",
  "senderId": "string",
  "messageContent": "string (optional)"
}
```

### Negotiation Endpoint

#### PUT `/api/chat/update-quotation`
Update quotation price after negotiation (when either party accepts)
```json
{
  "supplierId": "string",
  "rfqNumber": "string", 
  "materialNo": "string",
  "finalPrice": "number",
  "acceptedBy": "buyer|supplier",
  "senderId": "string"
}
```

## Socket.IO Events

### Client to Server Events

- `joinRoom`: Join a chat room
- `leaveRoom`: Leave current room
- `sendMessage`: Send a message
- `typing`: Indicate user is typing
- `stopTyping`: Stop typing indicator
- `markAsRead`: Mark messages as read
- `updatePrice`: Update price information

### Server to Client Events

- `newMessage`: New message received
- `userOnline`: User came online
- `userOffline`: User went offline
- `userTyping`: User is typing
- `userStoppedTyping`: User stopped typing
- `messagesRead`: Messages were read
- `priceUpdated`: Price was updated
- `quotationUpdated`: Final quotation was updated

## Database Schema

### Message Schema (Only Schema)
- supplierId: String (required)
- rfqNumber: String (required)
- quotedPrice: Number (optional)
- expectedPrice: Number (optional)
- bestPrice: Number (optional)
- materialNo: String (required)
- readBySupplier: Boolean (default: false)
- readByBuyer: Boolean (default: false)
- acceptedByBuyer: Boolean (default: null)
- acceptedBySupplier: Boolean (default: null)
- messageContent: String (required)
- senderType: String (supplier|buyer)
- senderId: String (required)
- timestamp: Date (auto-generated)

## Usage with UI5 Frontend

The backend is designed to work seamlessly with SAP UI5 frontend applications. Use the provided REST endpoints for data operations and Socket.IO for real-time features.

Example Socket.IO connection from UI5:
```javascript
const socket = io('http://localhost:3000');

// Join a chat room
socket.emit('joinRoom', {
  supplierId: 'SUP001',
  rfqNumber: 'RFQ001',
  materialNo: 'MAT001',
  userId: 'user123',
  userType: 'supplier'
});

// Listen for new messages
socket.on('newMessage', (message) => {
  // Update UI with new message
});

// Listen for quotation updates
socket.on('quotationUpdated', (data) => {
  // Handle final quotation update
  console.log('Final price:', data.finalPrice);
  console.log('Accepted by:', data.acceptedBy);
});
```

## Workflow Examples

### Buyer sends expected price:
```javascript
POST /api/chat/buyer/send-expected-price
{
  "supplierId": "SUP001",
  "rfqNumber": "RFQ001", 
  "materialNo": "MAT001",
  "expectedPrice": 1000,
  "senderId": "buyer123"
}
```

### Supplier accepts and updates quotation:
```javascript
POST /api/chat/supplier/accept-reject
{
  "supplierId": "SUP001",
  "rfqNumber": "RFQ001",
  "materialNo": "MAT001",
  "accepted": true,
  "senderId": "supplier456"
}

PUT /api/chat/update-quotation
{
  "supplierId": "SUP001",
  "rfqNumber": "RFQ001",
  "materialNo": "MAT001", 
  "finalPrice": 1000,
  "acceptedBy": "supplier",
  "senderId": "supplier456"
}
```