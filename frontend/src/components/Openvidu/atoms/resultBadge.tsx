// components/common/Badge.tsx
import React from "react";

interface BadgeProps {
    label: string;
    color?: string;
}

const Badge: React.FC<BadgeProps> = ({ label, color = "#3b82f6" }) => {
    return (
        <span
            style={{
                display: "inline-block",
                padding: "4px 10px",
                borderRadius: "12px",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "#fff",
                backgroundColor: color,
                marginLeft: "8px"
            }}
        >
      {label}
    </span>
    );
};

export default Badge;
