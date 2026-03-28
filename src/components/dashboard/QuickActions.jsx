// import React from "react";
// import { Upload, Lightbulb, Play, BarChart3 } from "lucide-react";
// import Button from "../ui/Button";

// const { VariantButton } = Button;

// const QuickActions = () => {
//   return (
//     <div className="bg-white rounded-xl p-6 shadow-sm">
//       <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
//       <div className="space-y-3">
//         <VariantButton className="w-full flex items-center justify-center gap-3 py-4">
//           <Upload className="w-5 h-5" />
//           <span>Upload Notes</span>
//         </VariantButton>
//         <VariantButton
//           variant="secondary"
//           className="w-full flex items-center justify-center gap-3 py-4"
//         >
//           <Lightbulb className="w-5 h-5" />
//           <span>Generate Quiz</span>
//         </VariantButton>
//         <VariantButton
//           variant="secondary"
//           className="w-full flex items-center justify-center gap-3 py-4"
//         >
//           <Play className="w-5 h-5" />
//           <span>Take Quiz</span>
//         </VariantButton>
//         <VariantButton
//           variant="secondary"
//           className="w-full flex items-center justify-center gap-3 py-4"
//         >
//           <BarChart3 className="w-5 h-5" />
//           <span>View Analytics</span>
//         </VariantButton>
//       </div>
//     </div>
//   );
// };

// export default QuickActions;

import { Upload, Lightbulb, Play, BarChart3 } from "lucide-react";
import Button from "../ui/Button";
import { useNavigate } from "react-router-dom";

const { VariantButton } = Button;

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      label: "Upload Notes",
      icon: Upload,
      path: "/upload",
      variant: "primary",
    },
    {
      label: "Generate Quiz",
      icon: Lightbulb,
      path: "/quiz",
      variant: "secondary",
    },
    {
      label: "Take Quiz",
      icon: Play,
      path: "/avaliable-quiz",
      variant: "secondary",
    },
    {
      label: "View Analytics",
      icon: BarChart3,
      path: "/analytics",
      variant: "secondary",
    },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>

      <div className="space-y-3">
        {actions.map(({ label, icon: Icon, path, variant }) => (
          <VariantButton
            key={label}
            variant={variant}
            onClick={() => navigate(path)}
            className="w-full flex items-center justify-center gap-3 py-4"
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </VariantButton>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
