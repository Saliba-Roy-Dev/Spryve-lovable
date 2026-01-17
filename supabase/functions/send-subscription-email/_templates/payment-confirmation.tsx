import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Hr,
} from 'https://esm.sh/@react-email/components@0.0.22';
import * as React from 'https://esm.sh/react@18.3.1';

interface PaymentConfirmationEmailProps {
  userName: string;
  planName: string;
  amount: number;
  currency: string;
  expiryDate: string;
  dashboardUrl: string;
}

export const PaymentConfirmationEmail = ({
  userName,
  planName,
  amount,
  currency,
  expiryDate,
  dashboardUrl,
}: PaymentConfirmationEmailProps) => (
  <Html>
    <Head />
    <Preview>Your Ignitia subscription is now active!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Payment Confirmed! 🎉</Heading>
        <Text style={text}>Hi {userName},</Text>
        <Text style={text}>
          Thank you for subscribing to Ignitia! Your payment has been successfully processed and your premium subscription is now active.
        </Text>
        
        <Section style={infoBox}>
          <Text style={infoTitle}>Subscription Details</Text>
          <Text style={infoText}>
            <strong>Plan:</strong> {planName}
          </Text>
          <Text style={infoText}>
            <strong>Amount:</strong> {currency} {amount}
          </Text>
          <Text style={infoText}>
            <strong>Next billing date:</strong> {expiryDate}
          </Text>
        </Section>

        <Text style={text}>
          You now have full access to:
        </Text>
        <ul style={list}>
          <li style={listItem}>All exclusive programs and accelerators</li>
          <li style={listItem}>Premium resources and toolkits</li>
          <li style={listItem}>Priority mentorship sessions</li>
          <li style={listItem}>Networking events and community access</li>
          <li style={listItem}>Industry insights and reports</li>
        </ul>

        <Link
          href={dashboardUrl}
          target="_blank"
          style={button}
        >
          Go to Dashboard
        </Link>

        <Hr style={hr} />

        <Text style={footer}>
          Questions? Contact us at support@ignitia.com
        </Text>
        <Text style={footer}>
          <Link
            href="https://ignitia.com"
            target="_blank"
            style={{ ...link, color: '#898989' }}
          >
            Ignitia
          </Link>
          {' · '}Empowering startup founders worldwide
        </Text>
      </Container>
    </Body>
  </Html>
);

export default PaymentConfirmationEmail;

const main = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
};

const h1 = {
  color: '#333',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '40px 0',
  padding: '0 40px',
};

const text = {
  color: '#333',
  fontSize: '16px',
  lineHeight: '26px',
  margin: '16px 40px',
};

const infoBox = {
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  padding: '24px',
  margin: '24px 40px',
  border: '1px solid #e9ecef',
};

const infoTitle = {
  color: '#333',
  fontSize: '18px',
  fontWeight: 'bold',
  margin: '0 0 16px 0',
};

const infoText = {
  color: '#555',
  fontSize: '14px',
  lineHeight: '22px',
  margin: '8px 0',
};

const list = {
  margin: '16px 40px',
  paddingLeft: '20px',
};

const listItem = {
  color: '#333',
  fontSize: '16px',
  lineHeight: '26px',
  margin: '8px 0',
};

const button = {
  backgroundColor: '#5046e4',
  borderRadius: '6px',
  color: '#fff',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  padding: '12px 24px',
  margin: '32px 40px',
};

const hr = {
  borderColor: '#e9ecef',
  margin: '32px 40px',
};

const footer = {
  color: '#898989',
  fontSize: '12px',
  lineHeight: '22px',
  margin: '8px 40px',
};

const link = {
  color: '#5046e4',
  textDecoration: 'underline',
};
