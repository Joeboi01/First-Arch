import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUp, CalendarDays, Check, ChevronDown, Facebook, Instagram, Mail, MapPin, MessageCircle, Music2, Phone, Plus, Quote, Send, ShieldCheck, Sparkles, SprayCan, Star, Users } from 'lucide-react';
import { getContent } from '../lib/storage';
import { articleDate, postHref } from '../lib/blog';
import { imageSource, media, uploadedImagePattern, whatsApp } from '../lib/content';
import QuoteForm from './quote-form';
import { HeroSlider, MobileNavigation, SiteSearch } from './bixol-controls';
import { ScrollMotion } from './scroll-motion';
import { ClientMarquee } from './client-marquee';
import './bixol.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const { business, hero } = (await getContent()).content;
  const siteUrl = process.env.SITE_URL;
  return {
    title: `${business.name} | Cleaning in Serekunda, The Gambia`,
    description: hero.description,
    icons: { icon: '/favicon.svg' },
    ...(siteUrl ? {
      metadataBase: new URL(siteUrl),
      openGraph: { description: hero.description, images: [imageSource(hero.image)] },
    } : {}),
  };
}

const navigation = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services', children: [['Featured services', '#services'], ['All services', '#all-services']] },
  { label: 'About', href: '#about', children: [['How it works', '#steps'], ['FAQ', '#faq']] },
  { label: 'Portfolio', href: '#gallery' },
  { label: 'Blog', href: '#blog' },
  { label: 'Contact', href: '#contact' },
];

const socialProfiles = [
  { Icon: Facebook, label: 'Facebook', href: 'https://www.facebook.com/share/1GAVaTYKxf/' },
  { Icon: Music2, label: 'TikTok', href: 'https://www.tiktok.com/@first.arch.group' },
  { Icon: Instagram, label: 'Instagram', href: 'https://www.instagram.com/firstarchgroup' },
];

function Brand({ name, className = '' }) {
  return <a href="#home" className={`bx-brand ${className}`} aria-label={`${name} home`}>
    <Image src="/favicon.svg" alt="" width={69} height={57} preload={className !== 'bx-footer-brand'} />
    {name === 'First Arch Cleaning Services' ? <><strong>First Arch</strong><small>CLEANING SERVICES</small></> : <strong>{name}</strong>}
  </a>;
}

function SocialLinks({ quote }) {
  return <div className="bx-social">
    {socialProfiles.map(({ Icon, label, href }) => <a key={label} href={href} aria-label={label}><Icon size={16} aria-hidden="true" /></a>)}
    <a href={quote} aria-label="WhatsApp"><MessageCircle size={16} aria-hidden="true" /></a>
  </div>;
}

function Header({ business, quote, telephone, searchEntries, showBlog, showGallery }) {
  const links = navigation.filter(({ href }) => (href !== '#blog' || showBlog) && (href !== '#gallery' || showGallery));
  return <header className="bx-header">
    <div className="bx-info"><div className="bx-container bx-info-inner">
      <div className="bx-info-links">
        <a href={telephone}><Phone size={15} aria-hidden="true" /><strong>Call for help:</strong>{business.phone}</a>
        <a href={`mailto:${business.email}`}><MessageCircle size={15} aria-hidden="true" /><strong>Mail us:</strong>{business.email}</a>
      </div>
      <SocialLinks quote={quote} />
    </div></div>
    <div className="bx-navbar"><div className="bx-container bx-navbar-inner">
      <Brand name={business.name} />
      <nav className="bx-menu" aria-label="Main navigation">
        <ul>{links.map(({ label, href, children }) => <li key={label}>
          <a href={href}>{label}</a>
          {children && <ul>{children.map(([item, anchor]) => <li key={anchor}><a href={anchor}>{item}</a></li>)}</ul>}
        </li>)}</ul>
      </nav>
      <SiteSearch entries={searchEntries} />
      <MobileNavigation links={links} />
    </div></div>
  </header>;
}

function Photo({ name, alt = Object.hasOwn(media, name) ? media[name].alt : '', sizes = '(max-width: 767px) 100vw, 50vw' }) {
  return <Image src={imageSource(name)} alt={alt} fill sizes={sizes} unoptimized={uploadedImagePattern.test(name)} />;
}

function ProjectPhoto({ image, title, phase }) {
  return <figure className="bx-project-photo bx-photo">
    <Photo name={image} alt={phase ? `${title} — ${phase.toLowerCase()} cleaning` : title}
      sizes={phase ? '(max-width: 900px) 50vw, 300px' : '(max-width: 540px) 100vw, (max-width: 900px) 50vw, 300px'} />
    {phase && <figcaption>{phase}</figcaption>}
  </figure>;
}

function SectionTitle({ eyebrow, title, accent, description, motion = true }) {
  return <div className={`bx-section-title bx-scroll-heading${motion ? ' bx-scroll-motion' : ''}`}>
    <span data-scroll-line>{eyebrow}</span>
    <h2><span data-scroll-line>{title}</span>{accent && <em data-scroll-line>{accent}</em>}</h2>
    {description && <p data-scroll-line>{description}</p>}
  </div>;
}

function ButtonLink({ href, children, Icon = Plus }) {
  return <a href={href} className="bx-button">{children}<span><Icon size={17} aria-hidden="true" /></span></a>;
}

export default async function Home() {
  const { business, hero, about, contact, services, faq, gallery, testimonials, clients, posts } = (await getContent()).content;
  const showGallery = gallery.length > 0;
  const telephone = `tel:+${business.phone.replace(/\D/g, '')}`;
  const quote = whatsApp(business.phone, `Hello ${business.name}, I’d like a free cleaning quote.`);
  const serviceQuote = title => whatsApp(business.phone, `Hello ${business.name}, I’d like a quote for ${title}.`);
  const featuredServices = services.slice(0, 4);
  const moreServices = services.slice(featuredServices.length);
  const benefits = [
    { title: 'Our team', detail: about.pointOne, Icon: Users },
    { title: 'Our equipment', detail: about.pointTwo, Icon: SprayCan },
    { title: 'Our guarantee', detail: about.pointThree, Icon: ShieldCheck },
  ];
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: business.name,
    telephone: business.phone,
    email: business.email,
    address: { '@type': 'PostalAddress', addressLocality: business.location, addressCountry: 'GM' },
    areaServed: business.areas,
  };
  const slides = [
    hero,
    { image: 'upholstery', title: 'A Fresh Start', accent: 'For Your Home', description: 'Book house cleaning, deep cleaning or upholstery care with our team in Greater Banjul.' },
    { image: 'floor', title: 'A Cleaner Workplace', accent: 'For Your Team', description: 'Ask about scheduled workplace cleaning and one-off post-construction cleans.' },
  ];
  const searchEntries = [
    { label: 'About First Arch', href: '#about' }, { label: 'Contact and quotes', href: '#contact' },
    ...services.map(({ title }, index) => ({ label: title, href: `#service-${index + 1}` })),
    ...faq.map(({ question }, index) => ({ label: question, href: `#faq-${index + 1}` })),
    ...gallery.map(({ title }, index) => ({ label: `Project: ${title}`, href: `#project-${index + 1}` })),
    ...posts.map(({ title, slug }) => ({ label: title, href: postHref(slug) })),
  ];

  return <div className="bixol-site" id="home">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <ScrollMotion />
    <a className="skip-link" href="#main">Skip to content</a>
    <Header business={business} quote={quote} telephone={telephone} searchEntries={searchEntries} showBlog={posts.length > 0} showGallery={showGallery} />
    <main id="main">
      <HeroSlider slides={slides} hours={business.hours} showGallery={showGallery}>
        <QuoteForm phone={business.phone} services={services} businessName={business.name} />
      </HeroSlider>

      <section className="bx-section" id="about"><div className="bx-container bx-two-column">
        <div className="bx-about-visual bx-scroll-motion">
          <div className="bx-about-photo bx-photo"><Photo name={about.image} /></div>
          <div className="bx-about-badge"><div><ShieldCheck size={25} /><span>Re-clean</span><strong>24–48h</strong></div></div>
          <div className="bx-about-facts">
            <div><CalendarDays size={34} /><p><strong>7 days</strong>Weekly availability</p></div>
            <div><SprayCan size={34} /><p><strong>Equipped</strong>Professional tools</p></div>
          </div>
        </div>
        <div className="bx-about-copy">
          <SectionTitle eyebrow="About First Arch" title={about.title} description={about.description} />
          <ul>{[about.pointOne, about.pointTwo, about.pointThree].map((point, index) => <li key={index}><Check size={17} aria-hidden="true" />{point}</li>)}</ul>
          <ButtonLink href="#services">View Details</ButtonLink>
        </div>
      </div></section>

      <section className="bx-section bx-services" id="services"><div className="bx-container">
        <div className="bx-services-heading">
          <SectionTitle eyebrow="Our services" title="Cleaning for Homes and Businesses" />
          <p className="bx-scroll-copy">Find the right clean for your home, office or property in Serekunda and Greater Banjul.</p>
        </div>
        <div className="bx-service-grid" id={moreServices.length ? undefined : 'all-services'}>
          {featuredServices.map((service, index) => <article className="bx-service-card bx-scroll-motion" key={index} id={`service-${index + 1}`}>
            <div className={`bx-service-image bx-photo${service.image ? '' : ' bx-service-image-empty'}`}>
              {service.image ? <Photo name={service.image} sizes="(max-width: 480px) 34vw, (max-width: 767px) 37vw, 220px" /> : <Sparkles size={38} aria-hidden="true" />}
            </div>
            <div className="bx-service-card-body">
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <a href={serviceQuote(service.title)} aria-label={`Request a quote for ${service.title}`}>Get a quote <ArrowRight size={17} aria-hidden="true" /></a>
            </div>
          </article>)}
        </div>
        {moreServices.length > 0 && <details className="bx-more-services bx-scroll-motion">
          <summary>
            <span>{`View ${moreServices.length} more ${moreServices.length === 1 ? 'service' : 'services'}`}</span>
            <ChevronDown size={20} aria-hidden="true" />
          </summary>
          <ul id="all-services">{moreServices.map((service, index) => <li key={index} id={`service-${featuredServices.length + index + 1}`}>
            <a href={serviceQuote(service.title)} aria-label={`Request a quote for ${service.title}`}>
              {service.image && <span className="bx-service-thumbnail bx-photo"><Photo name={service.image} sizes="52px" /></span>}
              <span className="bx-service-directory-copy"><strong>{service.title}</strong><span>{service.description}</span></span>
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </li>)}</ul>
        </details>}
      </div></section>

      <section className="bx-section bx-features" id="features"><div className="bx-container">
        <div className="bx-feature-panel bx-scroll-motion">
          <div className="bx-feature-copy">
            <SectionTitle eyebrow="Why choose us?" title="A Professional Team" accent="With a Local Touch" motion={false} />
            <p className="bx-feature-intro bx-scroll-copy">First Arch works across {business.areas}</p>
            <ul className="bx-feature-benefits">{benefits.map(({ title, detail, Icon }) => <li key={title}>
              <span className="bx-feature-icon"><Icon size={23} aria-hidden="true" /></span>
              <div><h3>{title}</h3><p>{detail}</p></div>
            </li>)}</ul>
          </div>
          <div className="bx-feature-picture bx-photo"><Photo name="office" /></div>
        </div>
      </div></section>

      {showGallery && <section className="bx-section bx-gallery" id="gallery"><div className="bx-container">
        <div className="bx-gallery-heading">
          <SectionTitle eyebrow="Our portfolio" title="Cleaning Projects" />
          <p className="bx-scroll-copy">Explore our work across homes, offices and commercial spaces.</p>
        </div>
        <div className="bx-gallery-grid">{gallery.map(({ title, service, location, caption, image, beforeImage }, index) => <article
          className={`bx-project bx-scroll-motion${beforeImage ? ' bx-project-paired' : ''}`} key={index} id={`project-${index + 1}`}>
          <div className="bx-project-photos">
            {beforeImage && <ProjectPhoto image={beforeImage} title={title} phase="Before" />}
            <ProjectPhoto image={image} title={title} phase={beforeImage ? 'After' : ''} />
          </div>
          <div className="bx-project-copy">
            <h3>{title}</h3>
            {(location || title.toLowerCase() !== service.toLowerCase()) && <p className="bx-project-meta">
              {location && <MapPin size={15} aria-hidden="true" />}{[service, location].filter(Boolean).join(' · ')}
            </p>}
            {caption && <p>{caption}</p>}
            <a href={serviceQuote(service)} aria-label={`Request a quote for ${service}`}>Get a quote <ArrowRight size={16} aria-hidden="true" /></a>
          </div>
        </article>)}</div>
      </div></section>}

      <section className="bx-section bx-steps" id="steps"><div className="bx-container">
        <div className="bx-centered"><SectionTitle eyebrow="How It Works" title="Book Your Clean" accent="In Three Easy Steps" /></div>
        <ol>
          <li className="bx-scroll-motion"><span><MessageCircle size={37} /><b>1</b></span><h3>Request a Quote</h3><p>Tell us what needs cleaning and where.</p></li>
          <li className="bx-scroll-motion"><span><CalendarDays size={37} /><b>2</b></span><h3>Choose a Date</h3><p>Agree on the scope, price and a time that suits you.</p></li>
          <li className="bx-scroll-motion"><span><Sparkles size={37} /><b>3</b></span><h3>We Take Care of It</h3><p>Our team arrives with the agreed equipment and supplies.</p></li>
        </ol>
      </div></section>

      <section className="bx-section bx-faq" id="faq"><div className="bx-container bx-two-column">
        <div className="bx-faq-photo bx-photo bx-scroll-motion"><Photo name="deep" /></div>
        <div>
          <SectionTitle eyebrow="FAQ" title="Get Answers to" accent="Common Questions" description="Find out how to book and what to expect from your clean." />
          <div className="bx-faq-items">{faq.map(({ question, answer }, index) => <details key={index} name="faq" id={`faq-${index + 1}`} open={index === 0}>
            <summary>{question}<Plus size={16} aria-hidden="true" /></summary><p>{answer}</p>
          </details>)}</div>
        </div>
      </div></section>

      <section className="bx-section bx-reviews" id="reviews"><div className="bx-container bx-centered">
        {testimonials.length > 0 ? <>
          <SectionTitle eyebrow="Client Feedback" title="What Our Clients" accent="Say About First Arch" />
          <div className="bx-testimonial-grid">{testimonials.map(({ name, quote: words, attribution, image, rating }, index) => <figure className="bx-testimonial bx-scroll-motion" key={index}>
            <Quote className="bx-review-mark" size={26} aria-hidden="true" />
            {rating && <span className="bx-review-stars" role="img" aria-label={`${rating} out of 5 stars`}>
              {Array.from({ length: Number(rating) }, (_, index) => <Star key={index} size={16} fill="currentColor" aria-hidden="true" />)}
            </span>}
            <blockquote><p>{words}</p></blockquote>
            <figcaption>
              {image && <span className="bx-review-photo bx-photo"><Photo name={image} alt="" sizes="52px" /></span>}
              <span><strong>{name}</strong>{attribution && <small>{attribution}</small>}</span>
            </figcaption>
          </figure>)}</div>
        </> : <SectionTitle eyebrow="Client Feedback" title="Tell Us About" accent="Your Experience" description="If First Arch has cleaned your space, you can share your experience on Google." />}
        <ButtonLink href="https://g.page/r/Ca8owgBOrDMVEBM/review" Icon={ArrowRight}>Leave a Review</ButtonLink>
      </div></section>

      {clients.length > 0 && <section className="bx-section bx-clients" id="clients"><div className="bx-container bx-centered">
        <SectionTitle eyebrow="Our Clients" title="Companies We’ve" accent="Worked With" />
        <ClientMarquee count={clients.length}>
          {[false, true].map(duplicate => <ul className="bx-client-grid" key={String(duplicate)} aria-hidden={duplicate || undefined}>
            {clients.map(({ name, image, website }, index) => {
              const client = <><span className="bx-client-logo bx-photo"><Photo name={image} alt="" sizes="160px" /></span><span>{name}</span></>;
              return <li key={index}>
                {website ? <a href={website} tabIndex={duplicate ? -1 : undefined}>{client}</a> : <div>{client}</div>}
              </li>;
            })}
          </ul>)}
        </ClientMarquee>
      </div></section>}

      {posts.length > 0 && <section className="bx-section bx-blog" id="blog"><div className="bx-container">
        <div className="bx-centered"><SectionTitle eyebrow="Cleaning Tips" title="From the First Arch" accent="Cleaning Blog" /></div>
        <div className="bx-article-grid">{posts.map(({ image, title, date, description, slug }, index) => <article className="bx-scroll-motion" key={slug} id={`post-${index + 1}`}>
          <Link href={postHref(slug)} className="bx-article-link" aria-labelledby={`post-title-${slug}`}>
            {image && <div className="bx-article-photo bx-photo"><Photo name={image} alt="" sizes="(max-width: 767px) 100vw, 33vw" /></div>}
            <div className="bx-article-copy">
              {date && <time dateTime={date}>{articleDate.format(new Date(date))}</time>}
              <h3 id={`post-title-${slug}`}>{title}</h3><p>{description}</p>
              <span className="bx-article-more">Read article <ArrowRight size={16} aria-hidden="true" /></span>
            </div>
          </Link>
        </article>)}</div>
      </div></section>}

      <section className="bx-contact" id="contact"><div className="bx-container">
        <div className="bx-contact-panel bx-two-column bx-scroll-motion">
          <div className="bx-scroll-heading"><h2 data-scroll-line>{contact.title}</h2><p data-scroll-line>{contact.description}</p>
            <div className="bx-contact-links">
              <a href={telephone}><Phone size={19} />{business.phone}</a>
              <a href={`mailto:${business.email}`}><Mail size={19} />{business.email}</a>
            </div>
            <div className="bx-contact-desktop-cta"><ButtonLink href="#appointment" Icon={Send}>Get a Quote</ButtonLink></div>
          </div>
          <div className="bx-contact-photo bx-photo"><Photo name="team" /></div>
        </div>
        <div className="bx-appointment bx-appointment-mobile">
          <p>{business.hours}</p><h2>Online Appointment</h2>
          <QuoteForm phone={business.phone} services={services} businessName={business.name} />
        </div>
      </div></section>
    </main>

    <footer className="bx-footer"><div className="bx-container">
      <Brand name={business.name} className="bx-footer-brand" />
      <div className={`bx-footer-columns bx-scroll-motion${showGallery ? '' : ' bx-footer-no-gallery'}`}>
        <div><h2>We are <span>First Arch!</span></h2><p>Professional cleaning for homes, offices and properties.</p><strong>Open Hours</strong><p>{business.hours}</p></div>
        <div><h2>Areas We Serve</h2><p>{business.areas}</p><SocialLinks quote={quote} /></div>
        <div><h2>Official Info</h2><p><MapPin size={16} />{business.location}</p><p><Phone size={16} /><a href={telephone}>{business.phone}</a></p><p><Mail size={16} /><a href={`mailto:${business.email}`}>{business.email}</a></p></div>
        {showGallery && <div><h2>Our Work</h2><div className="bx-footer-photos">{gallery.slice(0, 4).map(({ image, title }, index) => <a
          href={`#project-${index + 1}`} key={index} aria-label={`View project: ${title}`} className="bx-photo"><Photo name={image} alt="" sizes="80px" /></a>)}</div></div>}
      </div>
    </div><div className="bx-copyright">© {new Date().getFullYear()} {business.name}. All rights reserved.</div></footer>
    <a className="bx-scroll-top" href="#home" aria-label="Scroll to top"><ArrowUp size={22} /></a>
  </div>;
}
