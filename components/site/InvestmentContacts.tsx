import { investmentContacts } from "@/lib/investment-content";

export default function InvestmentContacts() {
  return <div className="investment-contacts">{investmentContacts.map(contact => <div className="investment-contact" key={contact.email}><h3>{contact.label}</h3><a href={`mailto:${contact.email}`}>{contact.email}</a><a href={`tel:${contact.tel}`}>{contact.phone}</a></div>)}</div>;
}
