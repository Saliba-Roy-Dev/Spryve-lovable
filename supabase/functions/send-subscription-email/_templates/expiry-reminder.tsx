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

interface ExpiryReminderEmailProps {
  userName: string;
  planName: string;
  expiryDate: string;
  daysRemaining: number;
  renewUrl: string;
}

export const ExpiryReminderEmail = ({
  userName,
  planName,
  expiryDate,
  daysRemaining,
  renewUrl,
}: ExpiryReminderEmailProps) => (
  <Html>
    <Head />
    <Preview>{`Your Ignitia subscription expires in ${daysRemaining} days`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Subscription Expiring Soon ⏰</Heading>
        <Text style={text}>Hi {userName},</Text>
        <Text style={text}>
          Your Ignitia <strong>{planName}</strong> subscription will expire in <strong>{daysRemaining} days</strong> on <strong>{expiryDate}</strong>.
        </Text>
        
        <Section style={warningBox}>
          <Text style={warningText}>
            After your subscription expires, you will lose access to:
          </Text>
          <ul style={list}>
            <li style={listItem}>Exclusive programs and accelerators</li>
            <li style={listItem}>Premium resources and toolkits</li>
            <li style={listItem}>Priority mentorship sessions</li>
            <li style={listItem}>Networking events access</li>
          </ul>
        </Section>

        <Text style={text}>
          Don't miss out on your premium benefits! Renew your subscription now to maintain uninterrupted access.
        </Text>

        <Link
          href={renewUrl}
          target="_blank"
          style={button}
        >
          Renew Subscription
        </Link>

        <Text style={text}>
          If you have any questions or need assistance, our support team is here to help.
        </Text>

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

export default ExpiryReminderEmail;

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

const warningBox = {
  backgroundColor: '#fff8e1',
  borderRadius: '8px',
  padding: '24px',
  margin: '24px 40px',
  border: '1px solid #ffd54f',
};

const warningText = {
  color: '#333',
  fontSize: '16px',
  fontWeight: 'bold',
  margin: '0 0 12px 0',
};

const list = {
  margin: '12px 0',
  paddingLeft: '20px',
};

const listItem = {
  color: '#555',
  fontSize: '14px',
  lineHeight: '24px',
  margin: '6px 0',
};

const button = {
  backgroundColor: '#f59e0b',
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
