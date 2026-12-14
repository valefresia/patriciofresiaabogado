import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  LockKeyhole,
  Mail,
  MessageCircle,
  Video,
} from "lucide-react";
import { Link } from "react-router-dom";
import principalPhoto from "../assets/images/patricio-principal.webp";
import studyPhoto from "../assets/images/patricio-en-estudio.webp";
import { BookingWidget } from "../components/BookingWidget";
import { CaseThumbnail } from "../components/CaseThumbnail";
import { SectionHeading } from "../components/SectionHeading";
import { pressCases } from "../data/cases";
import { site, whatsappUrl } from "../config/site";

const assurances = [
  {
    icon: LockKeyhole,
    title: "Secreto profesional",
    description: "La consulta se desarrolla con reserva y confidencialidad.",
  },
  {
    icon: Clock3,
    title: "Respuesta rápida",
    description: "Menos de 24 horas hábiles.",
  },
  {
    icon: Video,
    title: "Consulta por Meet",
    description: "Recibís el enlace para la videollamada por email.",
  },
];

const steps = [
  {
    number: "01",
    title: "Elegís un horario",
    description:
      "Consultá la disponibilidad y seleccioná el día y la hora que te resulten convenientes.",
  },
  {
    number: "02",
    title: "Completás tus datos",
    description:
      "Dejanos un medio de contacto y un motivo breve, sin incluir información sensible.",
  },
  {
    number: "03",
    title: "Recibís el enlace",
    description:
      "Te enviaremos por email la invitación para conversar por Google Meet.",
  },
];

export function HomePage() {
  const featuredCases = pressCases.filter((item) => item.quote);
  const gridCases = pressCases.filter((item) => !item.quote);

  return (
    <main>
      <section className="hero-section" id="inicio">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> Abogado penalista en Tucumán
            </span>
            <h1>
              Patricio
              <br />
              <span>Fresia</span>
            </h1>
            <p className="hero-title">{site.title}</p>
            <p className="hero-description">
              Enfoque jurídico sólido y actualizado.
            </p>
            <div className="consultation-note">
              <span className="note-line" /> Consulta sin costo{" "}
              <span className="note-separator">·</span> Por videollamada
            </div>
            <div className="hero-actions">
              <Link className="button" to="/reservar">
                Agendar consulta <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a
                className="button button-outline"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={17} aria-hidden="true" /> WhatsApp
              </a>
            </div>
          </div>
          <div className="hero-aside">
            <div className="portrait-card">
              <img
                src={principalPhoto}
                alt="Patricio Fresia, abogado penalista, con traje azul y fondo oscuro."
                width={576}
                height={720}
                fetchPriority="high"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      <BookingWidget />

      <section className="assurances-section" id="confianza">
        <div className="container assurances-grid">
          {assurances.map(({ icon: Icon, title, description }) => (
            <article className="assurance-item" key={title}>
              <span className="assurance-icon">
                <Icon size={20} aria-hidden="true" />
              </span>
              <div>
                <h2>{title}</h2>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section about-section" id="sobre-mi">
        <div className="container about-grid">
          <SectionHeading
            eyebrow="Perfil profesional"
            title="Derecho penal, con compromiso y rigor."
          />
          <div className="about-photo-frame">
            <img
              className="about-photo"
              src={studyPhoto}
              alt="Patricio Fresia, con traje azul, en una fotografía profesional."
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="about-content">
            <p className="about-lead">
              Soy Patricio Fresia, abogado egresado de la Universidad Nacional
              de Tucumán (UNT), con ejercicio profesional en San Miguel de
              Tucumán. Actualmente me encuentro especializándome en Derecho
              Penal en la Universidad de Buenos Aires (UBA). Mi práctica
              profesional está dedicada exclusivamente al Derecho Penal,
              brindando asesoramiento jurídico personalizado, con compromiso,
              responsabilidad y actualización constante. Acompaño a cada persona
              en la comprensión de su situación, el análisis de su caso y la
              evaluación de las distintas opciones legales disponibles,
              ofreciendo orientación y acompañamiento durante el proceso. Si
              necesitás realizar una consulta o recibir asesoramiento legal,
              podés comunicarte conmigo.
            </p>
          
            <div className="education-list">
              <div className="education-item">
                <span className="education-symbol">01</span>
                <div>
                  <strong>Universidad Nacional de Tucumán</strong>
                </div>
              </div>
              <div className="education-item">
                <span className="education-symbol">02</span>
                <div>
                  <strong>Especialización en Derecho Penal</strong>
                  <span>Universidad de Buenos Aires (UBA) · En curso</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="practice-section section" id="areas">
        <div className="container practice-panel">
          <div>
            <span className="eyebrow">Área de práctica</span>
            <h2>Una práctica enfocada.</h2>
            <p>
              Atención dedicada exclusivamente al Derecho Penal, con análisis de
              cada situación y sus particularidades.
            </p>
          </div>
          <div className="practice-label">
            <span className="practice-dot" /> Derecho Penal
          </div>
        </div>
      </section>

      <section className="section press-section" id="casos">
        <div className="container">
          <SectionHeading eyebrow="Casos y prensa" title="Mis casos" />
          {featuredCases.length > 0 && (
            <div className="press-featured-list">
              {featuredCases.map((item) => (
                <article className="press-featured-card" key={item.id}>
                  <CaseThumbnail
                    title={item.title}
                    source={item.source}
                    thumbnail={item.thumbnail}
                  />
                  <div className="press-featured-content">
                    <span className="press-source">{item.source}</span>
                    <h3>{item.title}</h3>
                    <blockquote>“{item.quote}”</blockquote>
                    <cite>Patricio Fresia · {item.source}</cite>
                  </div>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    Ver nota <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          )}
          <div className="press-grid">
            {gridCases.map((item) => (
              <article className="press-card" key={item.id}>
                <CaseThumbnail
                  title={item.title}
                  source={item.source}
                  thumbnail={item.thumbnail}
                />
                <span className="press-source">{item.source}</span>
                <h3>{item.title}</h3>
                <a href={item.url} target="_blank" rel="noopener noreferrer">
                  Ver nota <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section process-section" id="consulta">
        <div className="container">
          <SectionHeading
            eyebrow="Consulta inicial sin costo"
            title="Simple, clara y por videollamada."
            description="La primera conversación es una oportunidad para plantear tu situación y conocer cómo continuar."
          />
          <div className="steps-grid">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
          <div className="duration-note">
            <Clock3 size={16} aria-hidden="true" /> Duración aproximada: 30 a 45
            minutos
          </div>
        </div>
      </section>

      <section className="contact-section section" id="contacto">
        <div className="container contact-panel">
          <div className="contact-copy">
            <span className="eyebrow">Contacto</span>
            <h2>Hablemos sobre tu consulta.</h2>
            <p>
              La consulta inicial no tiene costo. Reservá un horario o escribime
              por el canal que prefieras.
            </p>
            <div className="contact-actions">
              <Link className="button" to="/reservar">
                Agendar consulta <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a
                className="button button-outline"
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={17} aria-hidden="true" /> WhatsApp
              </a>
            </div>
          </div>
          <address className="contact-details">
            <a href={`mailto:${site.email}`}>
              <Mail size={18} aria-hidden="true" />
              <span>
                <small>Email</small>
                {site.email}
              </span>
            </a>
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <MessageCircle size={18} aria-hidden="true" />
              <span>
                <small>WhatsApp</small>
                {site.whatsappDisplay}
              </span>
            </a>
            <a href={site.instagramUrl} target="_blank" rel="noreferrer">
              <span className="instagram-icon" aria-hidden="true">

              </span>
              <span>
                <small>Instagram</small>
                {site.instagramHandle}
              </span>
            </a>
            <div className="location-item">
              <span className="location-pin" aria-hidden="true">
                
              </span>
              <span>
                <small>Ubicación</small>
                {site.location}
              </span>
            </div>
          </address>
        </div>
      </section>
    </main>
  );
}
