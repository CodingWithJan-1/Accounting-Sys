# Automated Accounting Cycle System for a Service Business

This project is an Automated Accounting Cycle System designed for service businesses. It provides a user-friendly interface for managing financial transactions, generating reports, and maintaining ledgers.

## Project Structure

The project is divided into two main parts: the client and the server.

### Client

The client is built using React.js and Tailwind CSS. It includes the following components:

- **Authentication**
  - Login: User authentication component.
  - Register: User registration component.

- **Dashboard**
  - Dashboard: Main interface for users after logging in.

- **Journal**
  - Journal Entry: Component for creating new journal entries.
  - Journal List: Displays a list of journal entries.

- **Ledger**
  - General Ledger: Displays the general ledger.
  - Subsidiary Ledger: Displays subsidiary ledgers.

- **Reports**
  - Balance Sheet: Generates and displays the Balance Sheet report.
  - Income Statement: Generates and displays the Income Statement report.
  - Trial Balance: Generates and displays the Trial Balance report.

- **Shared Components**
  - Header: Application layout header.
  - Sidebar: Navigation sidebar.
  - Footer: Application layout footer.

### Server

The server is built using Node.js and Express. It includes:

- **Controllers**
  - Auth Controller: Handles authentication-related requests.
  - Journal Controller: Manages journal entries.
  - Ledger Controller: Manages ledger entries.
  - Report Controller: Generates financial reports.

- **Models**
  - Account: Defines the Account model for the database.
  - Journal: Defines the Journal model for the database.
  - Ledger: Defines the Ledger model for the database.
  - User: Defines the User model for the database.

- **Routes**
  - Auth Routes: Defines routes for authentication-related requests.
  - Journal Routes: Defines routes for journal-related requests.
  - Ledger Routes: Defines routes for ledger-related requests.
  - Report Routes: Defines routes for report-related requests.

- **Configuration**
  - Database: Contains the database configuration and initialization.
  - Middleware: Protects routes that require authentication.

## Getting Started

To get started with the project, follow these steps:

1. Clone the repository:
   ```
   git clone <repository-url>
   ```

2. Navigate to the client directory and install dependencies:
   ```
   cd client
   npm install
   ```

3. Navigate to the server directory and install dependencies:
   ```
   cd ../server
   npm install
   ```

4. Set up the database by configuring the `database.js` file in the server's config directory.

5. Start the server:
   ```
   npm start
   ```

6. In a new terminal, navigate to the client directory and start the client:
   ```
   cd client
   npm start
   ```

## License

This project is licensed under the MIT License.