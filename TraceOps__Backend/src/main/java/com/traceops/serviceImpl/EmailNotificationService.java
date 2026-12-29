package com.traceops.serviceImpl;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailNotificationService {

    private final JavaMailSender mailSender;

    @Value("${traceops.alert.email}")
    private String alertEmail;

    public void sendDownAlert(String serviceName, String url, String error) {

        sendEmail(
                "🚨 TraceOps Alert: Service DOWN - " + serviceName,
                """
                Hello,

                TraceOps has detected that a monitored service is DOWN.

                Service: %s
                URL: %s
                Error: %s

                Please investigate immediately.

                Regards,
                TraceOps Monitoring System
                """.formatted(serviceName, url, error)
        );
    }

    public void sendRecoveryAlert(String serviceName, String url) {

        sendEmail(
                "✅ TraceOps Recovery: Service UP - " + serviceName,
                """
                Hello,

                Good news! Your monitored service has recovered.

                Service: %s
                URL: %s
                Status: UP

                TraceOps Monitoring System
                """.formatted(serviceName, url)
        );
    }

    private void sendEmail(String subject, String body) {

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setTo(alertEmail);
            message.setSubject(subject);
            message.setText(body);

            mailSender.send(message);

            log.info("TraceOps email notification sent: {}", subject);

        } catch (Exception e) {
            log.error("Failed to send TraceOps email: {}", e.getMessage());
        }
    }
}