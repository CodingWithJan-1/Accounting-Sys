import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 fix text-white py-6">
      <div className="container mx-auto text-center">
        <p className="text-sm">
          &copy; {new Date().getFullYear()} Automated Accounting Cycle System. All rights reserved.
        </p>
        <p className="text-xs mt-2">
          Designed for service businesses to automate the accounting cycle efficiently.
        </p>
      </div>
    </footer>
  );
};

export default Footer;