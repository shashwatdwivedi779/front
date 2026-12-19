import { ArrowRight, FileText, Globe, Mail, MapPin, Phone, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SALES_PHONES } from './catalog'
import { breadcrumbSchema, useSeo } from './seo'

const companyContact = {
  company: 'Ezytek Clean Pvt. Ltd.',
  address: '27, 28, 29/39, Amrit Steel Compound, South Side G.T. Road Industrial Area, Ghaziabad, Uttar Pradesh – 201001, India.',
  email: 'info@ezytekclean.com',
  phones: SALES_PHONES,
  website: 'https://ezytekglobal.com',
}

function LegalHeader({ badge, icon: Icon, title, subtitle, updated = '6 December 2026', switchLabel, switchTo }) {
  return (
    <header className="public-legal-header">
      <div className="public-legal-badge">
        <Icon size={15} aria-hidden="true" />
        <span>{badge}</span>
      </div>
      <h1>{title}</h1>
      <p className="public-legal-subtitle">{subtitle}</p>
      <div className="public-legal-meta">
        <span><strong>Last Updated:</strong> {updated}</span>
        <span><strong>Company:</strong> {companyContact.company}</span>
        <Link className="public-inline" to={switchTo}>
          {switchLabel} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </header>
  )
}

function LegalContactBlock({ intro }) {
  return (
    <div className="public-legal-contact">
      <p>{intro}</p>
      <div className="public-legal-contact-card">
        <strong>{companyContact.company}</strong>
        <p><MapPin size={15} aria-hidden="true" /> <span>{companyContact.address}</span></p>
        <p><Mail size={15} aria-hidden="true" /> <a href={'mailto:' + companyContact.email}>{companyContact.email}</a></p>
        {companyContact.phones.map((item) => (
          <p key={item.href}><Phone size={15} aria-hidden="true" /> <a href={'tel:' + item.href}>Sales: {item.display}</a></p>
        ))}
        <p><Globe size={15} aria-hidden="true" /> <a href={companyContact.website} target="_blank" rel="noopener noreferrer">{companyContact.website}</a></p>
      </div>
    </div>
  )
}

export function PrivacyPolicyPage() {
  useSeo({
    title: 'Privacy Policy | Ezytek Clean Pvt. Ltd.',
    description: 'Read the official Privacy Policy of Ezytek Clean Pvt. Ltd. explaining personal information collection, storage, protection, cookies, and user privacy rights.',
    canonical: '/privacy-policy',
    jsonLd: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Privacy Policy', path: '/privacy-policy' }])],
  })
  return (
    <section className="container public-page public-legal-page">
      <LegalHeader
        badge="EZYTEK PRIVACY POLICY"
        icon={Shield}
        title="Privacy Policy"
        subtitle="Personal Information Collection, Use and Protection"
        switchLabel="Read Terms & Conditions"
        switchTo="/terms-and-conditions"
      />

      <div className="public-panel public-legal-body">
        <section className="public-legal-section">
          <h2>1. Introduction</h2>
          <p>Welcome to <strong>Ezytek</strong>, operated by <strong>Ezytek Clean Pvt. Ltd.</strong> Founded in 2012 with a vision to enhance the power of cleaning, Ezytek provides professional cleaning solutions through high-performance yet economical products, including automatic vehicle washing systems, industrial cleaning equipment, cleaning machines, and related products and services.</p>
          <p>We respect your privacy and understand the importance of protecting personal information. This Privacy Policy explains how we collect, use, store, process, and protect information when you visit our website, use our mobile application, register for an account, submit enquiries, or interact with our services (collectively, the “Platform”).</p>
          <p>By accessing or using the Platform, you acknowledge that you have read and understood this Privacy Policy.</p>
        </section>

        <section className="public-legal-section">
          <h2>2. Information We Collect</h2>
          <p><strong>A. Personal information:</strong> When you register, submit an enquiry, or communicate with us, we may collect your full name, email address, mobile number, residential address, business address, account registration details, and information voluntarily provided through contact forms or enquiries.</p>
          <p><strong>B. Technical and usage information:</strong> Depending on the technologies and services we use, we may automatically collect IP address, browser type and version, device information, operating system, pages visited, website usage and interaction data, date and time of access, and information collected through cookies and similar technologies.</p>
          <p><strong>C. Communication information:</strong> If you contact Ezytek through email, phone, website forms, or other channels, we may process the information you provide to respond to your requests and maintain relevant business communication records.</p>
        </section>

        <section className="public-legal-section">
          <h2>3. How We Use Your Information</h2>
          <p>We may collect and process personal information for legitimate business and operational purposes, including:</p>
          <ul>
            <li>Creating and managing user accounts.</li>
            <li>Verifying user registration information.</li>
            <li>Responding to product enquiries and quotation requests.</li>
            <li>Providing product and service-related information.</li>
            <li>Communicating important account or service updates.</li>
            <li>Providing customer support and assistance.</li>
            <li>Improving our website, products, and user experience.</li>
            <li>Maintaining Platform security and preventing misuse.</li>
            <li>Detecting and preventing fraudulent or unauthorised activities.</li>
            <li>Meeting applicable legal and regulatory obligations.</li>
          </ul>
          <p>We do not intend to use personal information for purposes unrelated to those described in this Privacy Policy without an appropriate lawful basis.</p>
        </section>

        <section className="public-legal-section">
          <h2>4. How We Store and Protect Your Information</h2>
          <p>Ezytek takes reasonable technical and organisational measures to protect personal information against unauthorised access, alteration, disclosure, misuse, or destruction. Depending on the systems and services used, measures may include access restrictions and account permissions, secure authentication mechanisms, appropriate server and database security measures, secure communication protocols where supported, monitoring and security controls, and internal access procedures.</p>
          <p>Although we take reasonable steps to safeguard information, no internet-based platform or electronic storage system can be guaranteed to be completely secure. Users are also responsible for maintaining the confidentiality of their account credentials.</p>
        </section>

        <section className="public-legal-section">
          <h2>5. Sharing and Disclosure of Information</h2>
          <p>Ezytek does not sell personal information to third parties. We may share relevant information in limited circumstances:</p>
          <p><strong>A. Service providers:</strong> We may share necessary information with trusted providers supporting our operations, such as website hosting, cloud infrastructure, email and communication, website security, and analytics providers where applicable. Such providers may process information to provide their services, subject to applicable contractual and legal requirements.</p>
          <p><strong>B. Legal requirements:</strong> We may disclose information when required by applicable law, valid legal process, court order, or lawful request from an authorised government or regulatory authority.</p>
          <p><strong>C. Business operations:</strong> Information may be shared with authorised personnel or relevant business representatives when necessary to respond to customer enquiries, provide services, or manage legitimate business operations.</p>
        </section>

        <section className="public-legal-section">
          <h2>6. Cookies and Similar Technologies</h2>
          <p>Our website may use cookies and similar technologies to improve functionality and understand how visitors interact with the Platform. Cookies may maintain website functionality, remember preferences, support login sessions where applicable, understand website traffic and usage patterns, and improve performance and user experience.</p>
          <p>Users may manage or disable cookies through browser settings. Disabling certain cookies may affect some website features. Where required, we will obtain appropriate consent before using non-essential cookies or similar technologies.</p>
        </section>

        <section className="public-legal-section">
          <h2>7. Data Retention and Deletion</h2>
          <p>Ezytek Clean Pvt. Ltd. retains personal information only for as long as necessary to provide our services and meet legal obligations:</p>
          <ul>
            <li><strong>Account profile, saved equipment shortlist, quotation enquiries, and service complaints:</strong> Retained while your account remains active, and permanently deleted immediately upon verified account deletion.</li>
            <li><strong>Email verification OTPs:</strong> Automatically expire and are deleted within <strong>5 minutes</strong>.</li>
            <li><strong>Password reset links and codes:</strong> Automatically expire and are invalidated within <strong>15 minutes</strong> (or immediately upon use).</li>
            <li><strong>Statutory business records:</strong> Where commercial invoices or tax records have been issued offline under Indian law, only legally mandated accounting records may be retained as required by statute.</li>
          </ul>
        </section>

        <section className="public-legal-section">
          <h2>8. Account Deletion Procedure &amp; User Rights</h2>
          <p>You can permanently delete your Ezytek Clean account and associated data at any time using either our mobile app or website:</p>
          <ul>
            <li><strong>In the Ezytek Clean Mobile App:</strong> Open <em>Account → Delete Account</em>, request a 6-digit verification OTP to your registered email address, enter the OTP, and confirm permanent deletion.</li>
            <li><strong>On the Website:</strong> Sign in at <Link to="/account/delete">ezytekglobal.com/account/delete</Link> (via <em>Account → Delete Account</em>), verify with the email OTP, and confirm permanent deletion.</li>
            <li><strong>Via Email Support:</strong> If you cannot access your account, email <a href="mailto:info@ezytekclean.com">info@ezytekclean.com</a> from your registered email address with the subject “Account Deletion Request”. We process verified email requests within 7 business days.</li>
          </ul>
          <p><strong>What is deleted:</strong> Completing account deletion permanently removes your user profile (name, email, city, hashed password), saved equipment shortlist, quotation requests, service complaints, and active login sessions. This action cannot be undone.</p>
          <p>Subject to applicable laws, you may also request access to or correction of your personal information by contacting us.</p>
        </section>

        <section className="public-legal-section">
          <h2>9. Third-Party Websites and Services</h2>
          <p>Our Platform may contain links to external websites, applications, or third-party services. These platforms operate independently and may have their own privacy policies and data-handling practices. Ezytek does not control the privacy practices or content of third-party websites. We recommend reviewing relevant privacy policies before sharing personal information with external platforms.</p>
        </section>

        <section className="public-legal-section">
          <h2>10. Audience &amp; Children’s Privacy</h2>
          <p>The Ezytek Platform contains product catalogs and industrial equipment information suitable for general audiences (<strong>3+</strong>) with no age-restricted content. However, creating an account, submitting equipment quotations, or registering commercial service complaints is <strong>recommended for users aged 13 years and above</strong> (or under the supervision of a parent or legal guardian).</p>
          <p>We do not knowingly collect unnecessary personal data from young children. If a parent or guardian believes a child has submitted personal information without consent, please contact <a href="mailto:info@ezytekclean.com">info@ezytekclean.com</a> and we will promptly delete the account and data.</p>
        </section>

        <section className="public-legal-section">
          <h2>11. Data Security and Incident Management</h2>
          <p>We take reasonable steps to identify and address potential security risks involving personal information. In the event of a personal data breach, Ezytek will take appropriate measures in accordance with applicable legal requirements. These may include investigating the incident, implementing corrective actions, and notifying affected individuals or relevant authorities where required by law.</p>
        </section>

        <section className="public-legal-section">
          <h2>12. Changes to This Privacy Policy</h2>
          <p>Ezytek may update or revise this Privacy Policy to reflect changes in business operations, technology, services, or applicable legal requirements. Updated versions will be published on this page with a revised “Last Updated” date. Users are encouraged to review this page periodically.</p>
        </section>

        <section className="public-legal-section">
          <h2>13. In-App Privacy Policy Access &amp; Contact Us</h2>
          <p>This Privacy Policy is accessible at any time inside the <strong>Ezytek Clean mobile application</strong> via <em>Account → Privacy Policy</em> as well as on the registration screen, and online at <a href="https://ezytekglobal.com/privacy-policy">https://ezytekglobal.com/privacy-policy</a>.</p>
          <LegalContactBlock intro="If you have questions, concerns, account deletion requests, or privacy enquiries, please contact:" />
          <p className="public-legal-note">We will review privacy-related requests and respond in accordance with applicable legal requirements.</p>
        </section>
      </div>
    </section>
  )
}

export function TermsConditionsPage() {
  useSeo({
    title: 'Terms & Conditions | Ezytek Clean Pvt. Ltd.',
    description: 'Review the official Website and Application Terms & Conditions of Ezytek Clean Pvt. Ltd., including acceptable use, quotations, intellectual property, and governing law.',
    canonical: '/terms-and-conditions',
    jsonLd: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Terms & Conditions', path: '/terms-and-conditions' }])],
  })
  return (
    <section className="container public-page public-legal-page">
      <LegalHeader
        badge="EZYTEK TERMS OF USE"
        icon={FileText}
        title="Terms & Conditions"
        subtitle="Website and Application Terms of Use"
        switchLabel="Read Privacy Policy"
        switchTo="/privacy-policy"
      />

      <div className="public-panel public-legal-body">
        <section className="public-legal-section">
          <h2>1. Introduction</h2>
          <p>Welcome to <strong>Ezytek</strong>, a brand operated by <strong>Ezytek Clean Pvt. Ltd.</strong>, a company established in 2012 with a vision to enhance the power of cleaning.</p>
          <p>Ezytek specialises in professional cleaning solutions through its range of high-performance yet economical products, including automatic car washing systems, vehicle washing equipment, industrial cleaning machines, cleaning products, accessories, spare parts, and related solutions.</p>
          <p>Our company focuses on quality manufacturing, advanced technology, customised engineering, professional support, and reliable cleaning solutions for various industries, including automotive, railway, defence, and manufacturing.</p>
          <p>These Terms &amp; Conditions govern your access to and use of the Ezytek website, mobile application, and associated digital services (collectively, the “Platform”). By accessing, browsing, registering on, or using the Platform, you acknowledge that you have read and understood these Terms &amp; Conditions and agree to comply with them. If you do not agree, please discontinue using the Platform.</p>
        </section>

        <section className="public-legal-section">
          <h2>2. Audience &amp; Eligibility</h2>
          <p>Browsing the Ezytek Platform is open to general audiences (3+ rated). Creating an account, submitting equipment quotations, or raising service complaints is recommended for users aged 13 years and above, and commercial transactions should be entered into by authorised adults or under parental/guardian supervision.</p>
          <p>Users must ensure that their use of the Platform complies with applicable laws and regulations.</p>
        </section>

        <section className="public-legal-section">
          <h2>3. User Registration and Account Information</h2>
          <p>Certain features may require users to create an account or provide personal information, such as full name, email address, mobile number, residential or business address, and other information necessary for registration or service delivery.</p>
          <p>Users agree to provide accurate, complete, and up-to-date information; maintain the confidentiality of account credentials; avoid sharing credentials with unauthorised individuals; and notify Ezytek if they become aware of unauthorised account access.</p>
          <p>Users are responsible for activities conducted through their accounts, subject to applicable law. Ezytek may restrict or suspend accounts containing inaccurate information or involved in suspicious activities or violations of these Terms.</p>
        </section>

        <section className="public-legal-section">
          <h2>4. User Responsibilities and Acceptable Use</h2>
          <p>Users must use the Platform responsibly, respectfully, and lawfully. Users must not:</p>
          <ul>
            <li>Provide false, misleading, or fraudulent information.</li>
            <li>Use abusive, offensive, threatening, or inappropriate language when communicating with Ezytek representatives or other users.</li>
            <li>Attempt to gain unauthorised access to the Platform, its systems, or other user accounts.</li>
            <li>Upload or distribute malicious software, harmful files, or unauthorised content.</li>
            <li>Interfere with the security, functionality, or normal operation of the Platform.</li>
            <li>Copy, reproduce, distribute, or misuse website content without appropriate authorisation.</li>
            <li>Use the Platform for unlawful, fraudulent, or deceptive activities.</li>
            <li>Misuse contact forms, enquiry facilities, or other communication features.</li>
          </ul>
          <p>Users are expected to communicate professionally and cooperate respectfully with Ezytek’s customer support and service representatives.</p>
        </section>

        <section className="public-legal-section">
          <h2>5. Products, Services, and Product Information</h2>
          <p>Ezytek offers professional cleaning products and solutions, including automatic vehicle washing systems, industrial cleaning equipment, cleaning machines, accessories, spare parts, and related services.</p>
          <p>We make reasonable efforts to ensure that product descriptions, specifications, images, features, and other information displayed on the Platform are accurate and up to date. However, product images may differ slightly from actual products; specifications, designs, and features may change due to technical improvements or manufacturing updates; and availability may vary.</p>
          <p>Certain products may be customised according to customer requirements, available space, utilities, and cleaning cycles. Final technical specifications and commercial conditions may be confirmed through official quotations, proposals, or agreements. Users are encouraged to contact Ezytek for clarification before making business or purchasing decisions.</p>
        </section>

        <section className="public-legal-section">
          <h2>6. Enquiries, Quotations, and Business Communication</h2>
          <p>The Platform may allow users to submit product enquiries, request quotations, and communicate with Ezytek representatives. Submitting an enquiry or requesting a quotation does not automatically constitute a confirmed purchase, order, or contractual agreement.</p>
          <p>Any purchase, supply, installation, maintenance, or other commercial arrangement will be subject to separate written quotations, order confirmations, agreements, or applicable business terms communicated by Ezytek. Ezytek may review, accept, decline, or request additional information regarding submitted enquiries.</p>
        </section>

        <section className="public-legal-section">
          <h2>7. Intellectual Property Rights</h2>
          <p>All content available on the Platform, including the company name, logo, brand identity, website design, layout, visual elements, product photographs, descriptions, technical information, text, graphics, illustrations, software, and other original materials, is owned by Ezytek Clean Pvt. Ltd. or its respective licensors and is protected by applicable intellectual property laws.</p>
          <p>Users may access and use this content for personal or legitimate business information purposes. Users must not reproduce, modify, distribute, publish, sell, or commercially exploit protected content without prior written permission from the respective rights holder.</p>
        </section>

        <section className="public-legal-section">
          <h2>8. Privacy and Data Protection</h2>
          <p>Ezytek respects user privacy and is committed to handling personal information responsibly. We may collect names, email addresses, mobile numbers, residential or business addresses, account details, and other information voluntarily provided through the Platform.</p>
          <p>Information may be used for account registration and management, responding to enquiries and customer requests, providing product and service information, customer support, improving Platform functionality, maintaining security, preventing misuse, and complying with legal requirements.</p>
          <p>Collection, processing, storage, and handling of personal information are explained in our separate <Link to="/privacy-policy">Privacy Policy</Link>. By using the Platform, users acknowledge that their information will be handled in accordance with that policy and applicable data protection laws.</p>
        </section>

        <section className="public-legal-section">
          <h2>9. Third-Party Services and External Links</h2>
          <p>The Platform may contain links to third-party websites or use external service providers for hosting, analytics, communication, security, and other operational purposes. These services may operate under their own terms and privacy policies.</p>
          <p>Ezytek does not control all aspects of third-party services and is not responsible for their independent content, privacy practices, or availability. Users should review applicable third-party terms and privacy policies before using those services.</p>
        </section>

        <section className="public-legal-section">
          <h2>10. Website Availability and Maintenance</h2>
          <p>Ezytek aims to maintain a reliable and accessible Platform, but uninterrupted availability cannot be guaranteed. Temporary technical interruptions, scheduled maintenance, server or network issues, software updates, or temporary unavailability of features may occur.</p>
          <p>Ezytek may modify, update, suspend, or discontinue any part of the Platform when reasonably necessary for operational, technical, security, or business purposes.</p>
        </section>

        <section className="public-legal-section">
          <h2>11. Account Suspension and Termination</h2>
          <p>Ezytek may restrict, suspend, or terminate user accounts or access to Platform features if a user violates these Terms; provides false, misleading, or fraudulent information; engages in suspicious or unauthorised activities; attempts to compromise Platform security; uses the Platform for unlawful or abusive purposes; or if action is required by law.</p>
          <p>Where reasonably practicable and legally permissible, users may be notified of significant account restrictions or termination. Users may request account closure by contacting Ezytek through its official communication channels.</p>
        </section>

        <section className="public-legal-section">
          <h2>12. Disclaimer</h2>
          <p>Information and services available through the Platform are provided for general informational and business purposes. Although we make reasonable efforts to maintain accurate and updated information, Ezytek does not guarantee that all website content will always be complete, current, or free from errors.</p>
          <p>Technical specifications, product availability, and service offerings may change without prior notice. Nothing on the Platform should be interpreted as a binding commercial offer unless expressly confirmed through an authorised quotation, agreement, or written communication from Ezytek.</p>
        </section>

        <section className="public-legal-section">
          <h2>13. Limitation of Liability</h2>
          <p>To the maximum extent permitted by applicable law, Ezytek Clean Pvt. Ltd. shall not be liable for indirect, incidental, special, or consequential losses arising from the use of, inability to use, or temporary unavailability of the Platform.</p>
          <p>Ezytek shall not be responsible for losses arising from temporary website interruptions or technical issues, unauthorised activities resulting from circumstances beyond reasonable company control, third-party websites or services, or reliance on general Platform information without appropriate technical or commercial confirmation.</p>
          <p>Nothing in these Terms excludes or limits any liability that cannot legally be excluded or limited under applicable law.</p>
        </section>

        <section className="public-legal-section">
          <h2>14. Changes to These Terms &amp; Conditions</h2>
          <p>Ezytek may modify, update, or revise these Terms &amp; Conditions when necessary. Updated versions will be published on the Platform with a revised “Last Updated” date. Users are encouraged to review this page periodically. Where required by applicable law, significant changes will be communicated through appropriate channels.</p>
        </section>

        <section className="public-legal-section">
          <h2>15. Governing Law and Jurisdiction</h2>
          <p>These Terms &amp; Conditions shall be governed by and interpreted in accordance with the laws of India. Disputes arising from the use of the Platform or these Terms shall be subject to the jurisdiction of competent courts in accordance with applicable Indian law.</p>
        </section>

        <section className="public-legal-section">
          <h2>16. Contact Information</h2>
          <LegalContactBlock intro="If you have questions, concerns, or requests regarding these Terms & Conditions, please contact:" />
          <p className="public-legal-note">Thank you for choosing Ezytek. We appreciate your trust in our products and services.</p>
        </section>
      </div>
    </section>
  )
}
