
import React from "react";

const StatCard = ({ icon: Icon, label, value, color = "text-white" }) => {
    return (
        <div className="bg-[#111] border border-white/10 rounded-2xl p-4">
            <div className="flex items-center justify-between">
                <p className="text-gray-500 text-xs">{label}</p>

                {Icon && <Icon size={17} className="text-gray-500" />}
            </div>

            <h3 className={`text-xl font-semibold mt-3 ${color} text-sm text-white break-all min-w-0 `}>
                {value}
            </h3>
            
        </div>
    );
};

export default StatCard;
