import React from 'react';
import banner from '../assets/klshree.png'
const Banners: React.FC = () => {

  return (
    <div style={{ width: '100%' }}>
      <picture>
        {/* Mobile image */}
        
        {/* Desktop image */}
        <img
          src={banner}
          alt="Banner"
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
          }}
        />
      </picture>
    </div>
  );
};

export default Banners;