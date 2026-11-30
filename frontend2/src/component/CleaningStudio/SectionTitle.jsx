
import React from "react";

const SectionTitle = ({ icon: Icon, title, description }) => {
    return (
        <div className="flex items-start gap-3 mb-5">
            <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400">
                {Icon && <Icon size={19} />}
            </div>

            <div>
                <h2 className="text-white font-semibold text-base">
                    {title}
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                    {description}
                </p>
            </div>
        </div>
    );
};

export default SectionTitle;
