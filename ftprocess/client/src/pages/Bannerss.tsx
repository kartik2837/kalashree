// import React from 'react';
// // IMPORT YOUR 3 DIFFERENT IMAGES HERE
// import banner1 from '../assets/banner/ChatGPT Image Aug 8, 2026, 03_56_13 AM.png'; // Change to your actual path
// import banner2 from '../assets/banner/ChatGPT Image Aug 8, 2026, 04_01_11 AM.png'; // Change to your actual path
// import banner3 from '../assets/banner/ChatGPT Image Aug 8, 2026, 03_56_13 AM.png'; // Change to your actual path

// const Bannerss: React.FC = () => {
//   return (
//     <div className="banner-container">
//       <style>
//         {`
//           .banner-container {
//             width: 100%;
//             padding: 60px 20px;
//             display: flex;
//             justify-content: center;
//             box-sizing: border-box;
//             overflow: hidden;
//             background: transparent; /* No background */
//           }

//           .banner-card {
//             width: 100%;
//             max-width: 1600px; /* Increased to give big circles more room */
//             display: flex;
//             flex-direction: column;
//             align-items: center;
//           }

//           /* Text Section */
//           .banner-content {
//             text-align: center;
//             font-family: sans-serif;
//             z-index: 10;
//             margin-bottom: 70px;
//           }

//           .banner-content h2 {
//             margin: 0 0 10px 0;
//             font-size: 3.5rem; /* Larger heading */
//             font-weight: 900;
//             color: #222;
//             text-transform: uppercase;
//             letter-spacing: 2px;
//           }

//           .banner-content p {
//             margin: 0;
//             font-size: 1.4rem;
//             color: #555;
//           }

//           /* 3 Circular Images Wrapper */
//           .image-wrapper {
//             display: flex;
//             justify-content: center;
//             align-items: center;
//             gap: 60px; /* Space between the giant circles */
//             width: 100%;
//             flex-wrap: wrap;
//           }

//           /* Circular Container - BAHUT BADA SIZE */
//           .circle-container {
//             width: 450px; /* Massively increased size */
//             height: 450px;
//             border-radius: 50%;
//             border: 8px solid #fbbf24; /* Thicker golden border */
//             box-shadow: 0 25px 50px rgba(0, 0, 0, 0.2);
//             position: relative;
//             overflow: hidden; 
//             display: flex;
//             align-items: center;
//           }

//           /* The Background Images inside the circles */
//           .circle-bg-img {
//             width: 100%;
//             height: 100%;
//             object-fit: cover;
//             position: absolute;
//             top: 0;
//             left: 0;
//             z-index: 1;
//           }

//           /* The overlay strip for running text */
//           .running-text-strip {
//             position: absolute;
//             width: 100%;
//             background: rgba(0, 0, 0, 0.65); /* Darker strip for better text reading */
//             padding: 20px 0; /* Taller strip */
//             z-index: 2;
//             overflow: hidden;
//             white-space: nowrap;
//           }

//           /* The actual running text inside */
//           .running-text {
//             display: inline-block;
//             color: #fbbf24; 
//             font-size: 1.8rem; /* Bigger text to match bigger circle */
//             font-weight: bold;
//             font-family: sans-serif;
//             letter-spacing: 3px;
//             text-transform: uppercase;
//             animation: scrollText 8s linear infinite;
//           }

//           /* Continuous Wave Float Animations */
//           .circle-1 {
//             animation: waveFloat 4.5s ease-in-out infinite;
//           }
//           .circle-2 {
//             animation: waveFloat 4.5s ease-in-out infinite 1.5s; 
//           }
//           .circle-3 {
//             animation: waveFloat 4.5s ease-in-out infinite 3s; 
//           }

//           /* --- Keyframe Animations --- */
          
//           /* Smooth Up and down floating */
//           @keyframes waveFloat {
//             0%, 100% { transform: translateY(0px); }
//             50% { transform: translateY(-40px); } /* Floats higher now */
//           }

//           /* Scrolling text animation */
//           @keyframes scrollText {
//             0% { transform: translateX(100%); }
//             100% { transform: translateX(-100%); }
//           }

//           /* Mobile Responsiveness for smooth scaling */
//           @media (max-width: 1600px) {
//             .circle-container {
//               width: 380px;
//               height: 380px;
//             }
//             .running-text { font-size: 1.5rem; }
//           }

//           @media (max-width: 1300px) {
//             .circle-container {
//               width: 320px;
//               height: 320px;
//             }
//           }

//           @media (max-width: 1050px) {
//             .circle-container {
//               width: 280px;
//               height: 280px;
//             }
//             .running-text { font-size: 1.2rem; }
//             .banner-content h2 { font-size: 2.8rem; }
//           }

//           @media (max-width: 900px) {
//             .image-wrapper { flex-direction: column; gap: 50px; }
//             .circle-container {
//               width: 350px; /* Becomes big again when stacked on tablets */
//               height: 350px;
//             }
//             .running-text { font-size: 1.4rem; }
//           }

//           @media (max-width: 500px) {
//             .banner-content h2 { font-size: 2rem; }
//             .circle-container {
//               width: 300px;
//               height: 300px;
//             }
//             .running-text { font-size: 1.2rem; }
//           }
//         `}
//       </style>

//       <div className="banner-card">
//         <div className="banner-content">
//           <h2>Explore Our Klashree Homz</h2>
//           <p>Discover the best of Kalashree Homz</p>
//         </div>

//         <div className="image-wrapper">
          
//           {/* CIRCLE 1 */}
//           <div className="circle-container circle-1">
//             <img src={banner1} alt="Project 1" className="circle-bg-img" />
//             <div className="running-text-strip">
//               <div className="running-text">
//                 KALASHREE HOMZ • KALASHREE HOMZ •
//               </div>
//             </div>
//           </div>

//           {/* CIRCLE 2 */}
//           <div className="circle-container circle-2">
//             <img src={banner2} alt="Project 2" className="circle-bg-img" />
//             <div className="running-text-strip">
//               <div className="running-text">
//                 KALASHREE HOMZ • KALASHREE HOMZ •
//               </div>
//             </div>
//           </div>

//           {/* CIRCLE 3 */}
//           <div className="circle-container circle-3">
//             <img src={banner3} alt="Project 3" className="circle-bg-img" />
//             <div className="running-text-strip">
//               <div className="running-text">
//                 KALASHREE HOMZ • KALASHREE HOMZ •
//               </div>
//             </div>
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// };

// export default Bannerss;







import React from 'react';
// IMPORT YOUR 3 IMAGES HERE
import banner1 from '../assets/banner/ChatGPT Image Aug 8, 2026, 03_56_13 AM.png';
import banner2 from '../assets/banner/ChatGPT Image Aug 8, 2026, 04_01_11 AM.png';
import banner3 from '../assets/banner/ChatGPT Image Aug 8, 2026, 03_56_13 AM.png';

const Bannerss: React.FC = () => {
  return (
    <div className="banner-container">
      <style>
        {`
          /* ----- CONTAINER – stays above other content ----- */
          .banner-container {
            position: relative;          /* stacking context */
            z-index: 2;                 /* above most elements */
            width: 100%;
            padding: 40px 20px 80px 20px; /* extra bottom padding */
            display: flex;
            justify-content: center;
            box-sizing: border-box;
            overflow-x: hidden;
            background: transparent;
            clear: both;                /* prevent float overlaps */
          }

          .banner-card {
            width: 100%;
            max-width: 1600px;
            display: flex;
            flex-direction: column;
            align-items: center;
          }

          /* ----- TEXT ----- */
          .banner-content {
            text-align: center;
            font-family: sans-serif;
            z-index: 10;
            margin-bottom: 50px;
          }

          .banner-content h2 {
            margin: 0 0 10px 0;
            font-size: clamp(2rem, 5vw, 3.5rem);
            font-weight: 900;
            color: #222;
            text-transform: uppercase;
            letter-spacing: 2px;
          }

          .banner-content p {
            margin: 0;
            font-size: clamp(1rem, 2vw, 1.4rem);
            color: #555;
          }

          /* ----- WRAPPER (circles) ----- */
          .image-wrapper {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: clamp(20px, 4vw, 60px);
            width: 100%;
            flex-wrap: wrap;
          }

          /* ----- CIRCLE – perfectly round & responsive ----- */
          .circle-container {
            width: clamp(200px, 22vw, 450px);
            aspect-ratio: 1 / 1;
            border-radius: 50%;
            border: 6px solid #fbbf24;
            box-shadow: 0 15px 30px rgba(0,0,0,0.2);
            position: relative;
            overflow: hidden;
            display: flex;
            align-items: center;
            flex-shrink: 0;
          }

          .circle-bg-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            position: absolute;
            top: 0;
            left: 0;
            z-index: 1;
          }

          /* ----- RUNNING TEXT ----- */
          .running-text-strip {
            position: absolute;
            width: 100%;
            background: rgba(0, 0, 0, 0.65);
            padding: clamp(8px, 1.2vw, 20px) 0;
            z-index: 2;
            overflow: hidden;
            white-space: nowrap;
          }

          .running-text {
            display: inline-block;
            color: #fbbf24;
            font-size: clamp(0.9rem, 2.5vw, 1.8rem);
            font-weight: bold;
            font-family: sans-serif;
            letter-spacing: 2px;
            text-transform: uppercase;
            animation: scrollText 8s linear infinite;
          }

          /* ----- FLOAT ANIMATIONS ----- */
          .circle-1 { animation: waveFloat 4.5s ease-in-out infinite; }
          .circle-2 { animation: waveFloat 4.5s ease-in-out infinite 1.5s; }
          .circle-3 { animation: waveFloat 4.5s ease-in-out infinite 3s; }

          @keyframes waveFloat {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }

          @keyframes scrollText {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
          }

          /* ========================================
             RESPONSIVE – no cutoff on mobile
          ======================================== */

          /* Tablets & small laptops */
          @media (max-width: 1024px) {
            .circle-container {
              width: clamp(200px, 20vw, 320px);
            }
          }

          /* Large phones / small tablets */
          @media (max-width: 768px) {
            .image-wrapper {
              gap: 30px;
            }
            .circle-container {
              width: clamp(220px, 40vw, 300px);
            }
          }

          /* Mobile (≤ 480px) – full width, no cut */
          @media (max-width: 480px) {
            .banner-container {
              padding: 20px 8px 50px 8px;
            }

            .image-wrapper {
              gap: 25px;
              flex-direction: column;
            }

            .circle-container {
              width: 90vw;
              max-width: 340px;
              border-width: 5px;
            }

            .running-text-strip {
              padding: 10px 0;
            }

            .running-text {
              font-size: 1.2rem;
            }

            .banner-content {
              margin-bottom: 20px;
            }

            .banner-content h2 {
              font-size: 1.6rem;
            }

            .banner-content p {
              font-size: 1rem;
            }
          }

          /* Very small phones (≤ 360px) */
          @media (max-width: 360px) {
            .circle-container {
              width: 88vw;
              max-width: 300px;
            }

            .running-text {
              font-size: 1rem;
            }

            .banner-content h2 {
              font-size: 1.4rem;
            }
          }
        `}
      </style>

      <div className="banner-card">
        <div className="banner-content">
          <h2>Explore Our Kalashree Homz</h2>
          <p>Discover the best of Kalashree Homz</p>
        </div>

        <div className="image-wrapper">
          {/* CIRCLE 1 */}
          <div className="circle-container circle-1">
            <img src={banner1} alt="Project 1" className="circle-bg-img" />
            <div className="running-text-strip">
              <div className="running-text">
                KALASHREE HOMZ • KALASHREE HOMZ •
              </div>
            </div>
          </div>

          {/* CIRCLE 2 */}
          <div className="circle-container circle-2">
            <img src={banner2} alt="Project 2" className="circle-bg-img" />
            <div className="running-text-strip">
              <div className="running-text">
                KALASHREE HOMZ • KALASHREE HOMZ •
              </div>
            </div>
          </div>

          {/* CIRCLE 3 */}
          <div className="circle-container circle-3">
            <img src={banner3} alt="Project 3" className="circle-bg-img" />
            <div className="running-text-strip">
              <div className="running-text">
                KALASHREE HOMZ • KALASHREE HOMZ •
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Bannerss;
