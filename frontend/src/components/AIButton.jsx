// import React, { useState } from "react";
// import { enhanceTextAPI } from "../services/api";

// const AIButton = ({ text, onUpdate }) => {
//   const [loading, setLoading] = useState(false);

//   const handleClick = async () => {
//     if (!text) return;

//     try {
//       setLoading(true);

//       const res = await enhanceTextAPI(text);

//       if (res?.text) {
//         onUpdate(res.text); // 🔥 update parent field
//       }
//     } catch (err) {
//       alert("AI failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <button
//       onClick={handleClick}
//       disabled={loading}
//       className="text-xs bg-purple-600 text-white px-2 py-1 rounded ml-2"
//     >
//       {loading ? "..." : "✨ Improve"}
//     </button>
//   );
// };

// export default AIButton;
