function AmazonMarkIcon({ className = '', size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M14.2 16.8c-0.9 0.8-2.1 1.2-3.3 1.2-1.9 0-3.3-1.1-3.3-2.8 0-2 1.6-3.1 4.1-3.1 0.8 0 1.5 0.1 2.2 0.3v-0.6c0-1.3-0.8-2-2.4-2-1 0-1.9 0.2-3 0.7l-0.8-1.9c1.3-0.6 2.6-0.9 4.1-0.9 1.6 0 2.8 0.4 3.6 1.2 0.8 0.8 1.1 1.9 1.1 3.4v5.4h-2.2v-0.9Zm-0.2-2.6c-0.5-0.2-1.1-0.3-1.7-0.3-1.3 0-2.1 0.5-2.1 1.4 0 0.8 0.7 1.2 1.6 1.2 1.3 0 2.2-0.7 2.2-1.8v-0.5Z"
        fill="currentColor"
      />
      <path
        d="M6 18.4c2.1 1.5 4.5 2.3 7.2 2.3 2.4 0 4.8-0.6 6.8-1.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M17.8 18.6l2.2 0.2-0.9 2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default AmazonMarkIcon;