import type { ReactNode } from "react";
import { investmentContacts } from "@/lib/investment-content";
import { EggIcon, MailIcon, PhoneIcon } from "./Icons";

const icon = (path: ReactNode) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{path}</svg>;

// Un icono por tema de proyecto, en el mismo orden que investmentContacts.
const topicIcons: ReactNode[] = [
  <EggIcon key="huevos" />,
  icon(<path d="M13 6.5a3 3 0 0 1 5.6 1.5l2.4 1-2.6 1.2c-.3 1-.9 1.8-1.7 2.4H18c0 4.5-3.6 7.4-8 7.4-3.8 0-6.5-2.3-7-6.5 2 1.2 4 1.4 6 .8 1.6-.5 3-1.6 3.7-3.1L13 6.5ZM16 7.8h.01M3 21h18" />),
  icon(<><rect x="3" y="3" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" /></>),
];

export default function InvestmentContacts() {
  return <div className="investment-contacts">{investmentContacts.map((contact, index) => <div className="investment-contact" key={contact.email}>
    <span className="investment-contact-icon">{topicIcons[index]}</span>
    <h3>{contact.label}</h3>
    <a className="investment-contact-link" href={`mailto:${contact.email}`}><span className="investment-contact-link-icon"><MailIcon /></span><span><small>Correo</small>{contact.email}</span></a>
    <a className="investment-contact-link" href={`tel:${contact.tel}`}><span className="investment-contact-link-icon"><PhoneIcon /></span><span><small>Teléfono</small>{contact.phone}</span></a>
  </div>)}</div>;
}
