import React from "react";

const Card = ({ title, children }) => (
  <div className="bg-white shadow-sm rounded-2xl p-5 border border-gray-100 hover:shadow-md transition-shadow">
    {title && (
      <h3 className="text-gray-700 text-sm font-semibold mb-2 uppercase tracking-wide">
        {title}
      </h3>
    )}
    <div className="text-gray-800 text-lg font-medium">{children}</div>
  </div>
);

export default Card;
