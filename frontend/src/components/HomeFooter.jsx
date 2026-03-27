// HomeFooter.jsx — footer with contact info, quick links, and social links
import React from 'react';

const footerColumns = [
  { heading: 'Company', links: ['About Us', 'Press', 'Blog', 'Careers'] },
  { heading: 'Support', links: ['Help Center', 'Contact Us', 'FAQ', 'System Status'] },
  { heading: 'Legal', links: ['Terms of Service', 'Privacy Policy', 'Security', 'Cookie Policy'] },
];

const socialLinks = ['Facebook', 'Twitter', 'Instagram', 'LinkedIn'];

export default function HomeFooter() {
  return (
    <footer id="contact" className="bg-dark text-white/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">

          {/* Brand blurb */}
          <div>
            <div className="flex items-center gap-2 font-extrabold text-xl text-white mb-3">
              <span className="text-2xl">🚌</span>
              <span>Travel<span className="text-primary">Go</span></span>
            </div>
            <p className="text-sm leading-relaxed mb-4">Your trusted partner for bus travel. Fast, safe, and affordable journeys nationwide.</p>
            <p className="text-xs">support@travelgo.com</p>
            <p className="text-xs">+91 98000 00000</p>
          </div>

          {/* Link columns */}
          {footerColumns.map((column) => (
            <div key={column.heading}>
              <h4 className="font-semibold text-white mb-3 text-sm">{column.heading}</h4>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="#!" className="text-sm hover:text-white transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <span>© 2026 TravelGo. All rights reserved.</span>
          <div className="flex gap-4">
            {socialLinks.map((social) => (
              <a key={social} href="#!" className="hover:text-white transition-colors">{social}</a>
            ))}
          </div>
        </div>

      </div>
    </footer>
  );
}
