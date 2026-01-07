import React from 'react';

const HeroSection = ({
  backgroundImage,
  headline,
  subheadline,
  ctaText,
  ctaUrl,
  image,
  imageAlt = 'Hero illustration'
}) => {
  return (
    <section 
      className="hero-section"
      style={{ backgroundImage: `url(${backgroundImage})` }}
      role="banner"
      aria-label="Hero section"
    >
      <div className="hero-overlay" aria-hidden="true"></div>
      <div className="hero-container">
        <div className="hero-content">
          <h1 className="hero-headline">{headline}</h1>
          {subheadline && (
            <p className="hero-subheadline">{subheadline}</p>
          )}
          {ctaText && ctaUrl && (
            <a 
              href={ctaUrl} 
              className="hero-cta"
              role="button"
              aria-label={`${ctaText} - Navigate to ${ctaUrl}`}
            >
              {ctaText}
            </a>
          )}
        </div>
        {image && (
          <div className="hero-image">
            <img 
              src={image} 
              alt={imageAlt}
              loading="eager"
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default HeroSection;