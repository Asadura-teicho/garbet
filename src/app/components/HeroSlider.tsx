import Slider from 'react-slick';

const slides = [
  {
    id: 1,
    image: '/assets/6b25af3fc63b855ab1d685382f87b4c12b5067d2.png',
    type: 'custom',
    discount: '',
    title: '',
    subtitle: ''
  },
  {
    id: 2,
    image: '/assets/7e2be0d32155949e6b204487f7b8195eaac95d41.png',
    type: 'custom',
    discount: '',
    title: '',
    subtitle: ''
  },
  {
    id: 3,
    image: '/assets/2aa5f6c6f8348c6eed747df512fb481f74563188.png',
    type: 'custom',
    discount: '',
    title: '',
    subtitle: ''
  },
  {
    id: 4,
    image: '/assets/829c563d89452f47b33ae624de65e7d770ba55ac.png',
    type: 'custom',
    discount: '',
    title: '',
    subtitle: ''
  },
  {
    id: 5,
    image: '/assets/c2ca212a36049c4470714878b2235fa60aab72d9.png',
    type: 'custom',
    discount: '',
    title: '',
    subtitle: ''
  }
];

export function HeroSlider() {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    arrows: true,
    pauseOnHover: true,
    fade: true,
    cssEase: 'ease-in-out',
    prevArrow: <CustomPrevArrow />,
    nextArrow: <CustomNextArrow />,
    appendDots: (dots: any) => (
      <div style={{ bottom: '20px' }}>
        <ul style={{ margin: '0px', padding: '0px', display: 'flex', justifyContent: 'center', gap: '8px' }}> {dots} </ul>
      </div>
    ),
    customPaging: () => (
      <div
        style={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.5)',
          cursor: 'pointer'
        }}
      ></div>
    )
  };

  return (
    <div className="w-full relative">
      <style>{`
        .hero-slider .slick-slider {
          position: relative;
        }
        .hero-slider .slick-list {
          overflow: hidden;
        }
        .hero-slider .slick-dots {
          bottom: 20px;
          z-index: 10;
        }
        .hero-slider .slick-dots li {
          margin: 0;
        }
        .hero-slider .slick-dots li.slick-active div {
          background: #a855f7 !important;
          width: 30px;
          border-radius: 5px;
        }
        .hero-slider .slick-dots li div {
          transition: all 0.3s ease;
        }
        .hero-slider .slick-prev,
        .hero-slider .slick-next {
          z-index: 20;
          width: 50px;
          height: 50px;
        }
        .hero-slider .slick-prev {
          left: 25px;
        }
        .hero-slider .slick-next {
          right: 25px;
        }
        .hero-slider .slick-prev:before,
        .hero-slider .slick-next:before {
          display: none;
        }
      `}</style>
      <div className="hero-slider">
        <Slider {...settings}>
          {slides.map((slide) => (
            <div key={slide.id}>
              {slide.type === 'custom' ? (
                // Custom full-width image slide
                <div className="relative w-full overflow-hidden" style={{ aspectRatio: '42.33 / 15.8' }}>
                  <img
                    src={slide.image}
                    alt="Casino Promotion"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                // Promotional slides with text overlay
                <div className="relative w-full overflow-hidden bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700" style={{ aspectRatio: '42.33 / 15.8' }}>
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-10 right-20 w-64 h-64 bg-purple-500 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-10 left-20 w-64 h-64 bg-pink-500 rounded-full blur-3xl"></div>
                  </div>
                  
                  {/* Dot Pattern Overlay */}
                  <div 
                    className="absolute right-0 top-0 bottom-0 w-1/2 opacity-30"
                    style={{
                      backgroundImage: 'radial-gradient(circle, rgba(168, 85, 247, 0.4) 1px, transparent 1px)',
                      backgroundSize: '20px 20px'
                    }}
                  ></div>

                  <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
                    <div className="flex items-center justify-between w-full">
                      {/* Left Content */}
                      <div className="flex-1 z-10">
                        <div className="flex items-baseline gap-2 mb-2">
                          <div className="text-7xl md:text-8xl lg:text-9xl font-black text-white leading-none">
                            {slide.discount}
                          </div>
                        </div>
                        <div className="space-y-1">
                          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white tracking-wide">
                            {slide.title}
                          </h2>
                          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white tracking-wide">
                            {slide.subtitle}
                          </h2>
                        </div>
                        <button className="mt-6 px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold text-sm transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2">
                          <span className="text-xl">▶</span>
                          DETAYLAR
                        </button>
                      </div>

                      {/* Right Image */}
                      <div className="hidden md:block flex-1 relative h-full">
                        <img
                          src={slide.image}
                          alt={slide.title}
                          className="absolute right-0 top-1/2 transform -translate-y-1/2 h-[120%] w-auto object-contain drop-shadow-2xl"
                          style={{ maxHeight: '500px' }}
                        />
                        {/* Floating Casino Elements */}
                        <div className="absolute top-10 right-20 w-16 h-16 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center text-3xl animate-bounce" style={{ animationDelay: '0s', animationDuration: '3s' }}>
                          🎰
                        </div>
                        <div className="absolute top-32 right-10 w-12 h-12 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl animate-bounce" style={{ animationDelay: '0.5s', animationDuration: '2.5s' }}>
                          🎲
                        </div>
                        <div className="absolute bottom-20 right-32 w-14 h-14 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl animate-bounce" style={{ animationDelay: '1s', animationDuration: '3.5s' }}>
                          💎
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
}

function CustomPrevArrow(props: any) {
  const { onClick } = props;
  return (
    <button
      className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-black/50 hover:bg-purple-600 rounded-full flex items-center justify-center text-white transition-all duration-300 hover:scale-110 shadow-lg"
      onClick={onClick}
      aria-label="Previous slide"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
      </svg>
    </button>
  );
}

function CustomNextArrow(props: any) {
  const { onClick } = props;
  return (
    <button
      className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-black/50 hover:bg-purple-600 rounded-full flex items-center justify-center text-white transition-all duration-300 hover:scale-110 shadow-lg"
      onClick={onClick}
      aria-label="Next slide"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
      </svg>
    </button>
  );
}