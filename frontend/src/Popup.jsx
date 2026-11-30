import { useState } from 'react';

export default function Popup(props) {
const [isOpen, setIsOpen] = useState(false);
  return (
    <span
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <img src="/info.svg" style={{
        marginLeft: '25%',
        marginBottom: '40%'
      }} alt="info" width={16} height={16} />

      <dialog
        open={isOpen}
        style={{
          fontSize: 'clamp(1rem, 1vw, 1.5rem)',
          position: 'absolute',
          width: '8rem',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1000,
          color: 'rgb(0, 0, 0)',
          border: '5px solid rgba(168, 168, 168, 0.25)',
          borderRadius: 10,
          background: 'rgb(255, 255, 255)',
        }}
      >
        {props.text}
      </dialog>
    </span>
  );
}