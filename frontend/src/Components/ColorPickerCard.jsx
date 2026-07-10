import React, { useState } from "react";
import { motion } from "framer-motion";

const colors = [
    "#EF4444", // Red
    "#F59E0B", // Amber
    "#10B981", // Green
    "#3B82F6", // Blue
    "#8B5CF6", // Purple
    "#EC4899", // Pink
    "#FACC15", // Yellow
];

export default function ColorPickerFan() {
    const [selectedColor, setSelectedColor] = useState(colors[0]);

    const total = colors.length;
    const fanSpread = 40; // total degrees of spread

    return (
        <motion.div
            className="w-full max-w-xl p-6 rounded-2xl flex flex-col items-center"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
        >
            <h2 className="text-xl font-semibold mb-6 ">Pick a Color</h2>

            <div className="relative h-40 flex items-center justify-center">
                {colors.map((color, index) => {
                    const angle = (index - (total - 1) / 2) * (fanSpread / (total - 1));

                    return (
                        <motion.div
                            key={color}
                            onClick={() => setSelectedColor(color)}
                            whileHover={{ y: -10 }}
                            transition={{ type: "spring", stiffness: 300 }}
                            className={`absolute w-20 h-32 rounded-xl cursor-pointer border-2 origin-bottom transition-all ${
                                selectedColor === color
                                    ? "border-gray-900 shadow-lg scale-105 z-20"
                                    : "border-transparent hover:shadow-md z-10"
                            }`}
                            style={{
                                backgroundColor: color,
                                transform: `rotate(${angle}deg) translateY(-10px)`,
                            }}
                        >
                            <div className="text-xs text-white font-semibold drop-shadow text-center mt-2">
                                {color.toUpperCase()}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            <div className="flex items-center space-x-3 mt-6">
                <span className="text-sm text-gray-500">Selected:</span>
                <div
                    className="w-6 h-6 rounded-full border border-gray-300"
                    style={{ backgroundColor: selectedColor }}
                />
                <span className="text-sm font-mono text-gray-700">{selectedColor}</span>
            </div>
        </motion.div>
    );
}
