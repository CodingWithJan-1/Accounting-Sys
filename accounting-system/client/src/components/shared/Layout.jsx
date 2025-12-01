import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Fixed Header */}
      <Header />
      
      {/* Main content wrapper */}
      <div className="flex flex-1 pt-16">
        {/* Fixed Sidebar */}
        <Sidebar />
        
        {/* Scrollable Main Content */}
        <main className="flex-1 ml-64 p-6 bg-gray-100 overflow-y-auto">
          {children}
        </main>
      </div>
      
      {/* Footer at bottom */}
      <Footer />
    </div>
  );
};

export default Layout;