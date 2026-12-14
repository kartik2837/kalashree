import React from 'react';
import banner from '../assets/klshree.jpeg';

const Banners: React.FC = () => {
  return (
    <div style={{ width: '100%' }}>
      <picture>
        <img
          src={banner}
          alt="Kalashree Homz Special Collection Banner"
          width={1600}
          height={600}
          loading="lazy"
          decoding="async"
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
