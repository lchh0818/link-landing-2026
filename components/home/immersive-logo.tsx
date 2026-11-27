import styles from './immersive-home.module.css';

export function ImmersiveLogo() {
  return (
    <svg className={styles.logo} width="580" height="500" viewBox="0 0 580 500" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="home-metal-0" x1="85.5866" y1="234.377" x2="345.666" y2="395.402" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C6BDFF" /><stop offset=".32" stopColor="#5840F5" /><stop offset=".66" stopColor="#8D94FF" /><stop offset="1" stopColor="#4031BD" />
        </linearGradient>
        <linearGradient id="home-metal-1" data-logo-sheen x1="194.95" y1="66.981" x2="467.744" y2="244.135" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" /><stop offset=".3" stopColor="#A9AEC8" /><stop offset=".52" stopColor="#F8FAFC" /><stop offset=".8" stopColor="#8D93AF" /><stop offset="1" stopColor="#D6D9EF" />
        </linearGradient>
        <linearGradient id="home-metal-2" x1="434" y1="316" x2="454" y2="336" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" /><stop offset=".3" stopColor="#9BA0C8" /><stop offset=".52" stopColor="#FFFFFF" /><stop offset=".8" stopColor="#B4B7DA" /><stop offset="1" stopColor="#F9F7FF" />
        </linearGradient>
        <radialGradient id="home-assembly-glow"><stop stopColor="#C2AEFF" stopOpacity=".8" /><stop offset="1" stopColor="#A389FF" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse data-logo-flash cx="288" cy="252" rx="158" ry="136" fill="url(#home-assembly-glow)" opacity="0" />
      <g data-logo-lower>
        <path opacity="0.16" d="M295 438C356.856 438 407 432.18 407 425C407 417.82 356.856 412 295 412C233.144 412 183 417.82 183 425C183 432.18 233.144 438 295 438Z" fill="#7377BF"/>
        <path d="M185.74 230.469C168.677 238.431 153.896 250.566 142.765 265.753C131.634 280.94 124.511 298.688 122.056 317.357C119.6 336.026 121.891 355.012 128.716 372.561C135.542 390.11 146.681 405.655 161.105 417.758C175.529 429.862 192.772 438.134 211.239 441.809C229.706 445.484 248.802 444.444 266.761 438.785C284.72 433.125 300.962 423.03 313.986 409.431C327.01 395.832 336.395 379.17 341.274 360.983" strokeWidth="49" stroke="#4431B9"/>
        <path d="M170.468 216.335C153.404 224.297 138.624 236.433 127.493 251.62C116.362 266.807 109.239 284.555 106.784 303.223C104.328 321.892 106.619 340.878 113.444 358.427C120.269 375.976 131.409 391.521 145.833 403.625C160.257 415.728 177.5 424 195.967 427.675C214.434 431.35 233.53 430.31 251.489 424.651C269.448 418.992 285.69 408.896 298.714 395.298C311.738 381.699 321.123 365.036 326.002 346.85" strokeWidth="45" stroke="url(#home-metal-0)"/>
      </g>
      <g data-logo-upper>
        <path d="M461.063 145.366C474.268 207.491 434.61 268.558 372.486 281.763C310.361 294.968 249.294 255.311 236.089 193.186C222.884 131.061 262.541 69.994 324.666 56.7889C386.791 43.5839 447.858 83.2412 461.063 145.366Z" strokeWidth="53" stroke="#555A73"/>
        <path d="M443.834 131.648C457.039 193.773 417.382 254.84 355.257 268.045C293.132 281.25 232.065 241.593 218.86 179.468C205.655 117.343 245.312 56.2762 307.437 43.0712C369.562 29.8662 430.629 69.5235 443.834 131.648Z" strokeWidth="49" stroke="url(#home-metal-1)"/>
      </g>
      <path data-logo-outer opacity="0.8" d="M467.31 126.658C483.27 201.748 435.337 275.56 360.247 291.521C285.157 307.482 211.345 259.548 195.385 184.458C179.424 109.368 227.357 35.5565 302.447 19.5957C377.537 3.63479 451.349 51.5684 467.31 126.658Z" strokeWidth="2" stroke="#626269"/>
      <path data-logo-orbit opacity="0.7" d="M536.657 140.181C557.548 187.103 464.052 274.308 327.827 334.96C191.601 395.611 64.2337 406.741 43.3427 359.819C22.4517 312.897 115.948 225.692 252.173 165.04C388.399 104.389 515.766 93.2591 536.657 140.181Z" strokeWidth="2" stroke="white"/>
      <g data-logo-orb><path d="M444 336C449.523 336 454 331.523 454 326C454 320.477 449.523 316 444 316C438.477 316 434 320.477 434 326C434 331.523 438.477 336 444 336Z" fill="url(#home-metal-2)"/></g>
    </svg>
  );
}
