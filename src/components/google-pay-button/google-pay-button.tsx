/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Script from "next/script";
import { useCallback, useRef, useState } from "react";

declare const google: {
  payments: {
    api: {
      PaymentsClient: new (config: { environment: string }) => any;
    };
  };
};

/**
 * Google Pay API integration following the official tutorial:
 * https://developers.google.com/pay/api/web/guides/tutorial
 */

interface GooglePayButtonProps {
  log: (message: string, context?: any) => void;
}

// Step 1: Define API version
const baseRequest = {
  apiVersion: 2,
  apiVersionMinor: 0,
};

// Step 2: Request a payment token for your payment provider
const tokenizationSpecification = {
  type: "PAYMENT_GATEWAY",
  parameters: {
    gateway: "example",
    gatewayMerchantId: "exampleGatewayMerchantId",
  },
};

// Step 3: Define supported payment card networks
const allowedCardNetworks = [
  "AMEX",
  "DISCOVER",
  "INTERAC",
  "JCB",
  "MASTERCARD",
  "VISA",
];

// Step 4: Define supported payment card auth methods
const allowedCardAuthMethods = ["PAN_ONLY", "CRYPTOGRAM_3DS"];

// Step 5: Describe your allowed payment methods
const baseCardPaymentMethod = {
  type: "CARD",
  parameters: {
    allowedAuthMethods: allowedCardAuthMethods,
    allowedCardNetworks: allowedCardNetworks,
  },
};

const cardPaymentMethod = {
  ...baseCardPaymentMethod,
  tokenizationSpecification: tokenizationSpecification,
};

function getGoogleIsReadyToPayRequest() {
  return {
    ...baseRequest,
    allowedPaymentMethods: [baseCardPaymentMethod],
  };
}

function getGooglePaymentDataRequest() {
  return {
    ...baseRequest,
    allowedPaymentMethods: [cardPaymentMethod],
    transactionInfo: {
      totalPriceStatus: "FINAL",
      totalPrice: "10.00",
      currencyCode: "BRL",
      countryCode: "BR",
    },
    merchantInfo: {
      merchantName: "Merchant FastPay",
      merchantId: "exampleMerchantId",
    },
  };
}

export const GooglePayButton = ({ log }: GooglePayButtonProps) => {
  const buttonContainerRef = useRef<HTMLDivElement>(null);
  const paymentsClientRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);

  // Step 10: Process payment data
  const processPayment = useCallback(
    (paymentData: any) => {
      const paymentToken =
        paymentData.paymentMethodData.tokenizationData.token;

      log("Pagamento processado com sucesso!", {
        paymentMethodData: paymentData.paymentMethodData,
        token: paymentToken,
      });
    },
    [log]
  );

  // Step 9: Handle click on the Google Pay button - loadPaymentData
  const onGooglePayButtonClicked = useCallback(() => {
    const paymentsClient = paymentsClientRef.current;
    if (!paymentsClient) return;

    const paymentDataRequest = getGooglePaymentDataRequest();
    log("Solicitando dados de pagamento...", paymentDataRequest);

    paymentsClient
      .loadPaymentData(paymentDataRequest)
      .then((paymentData: any) => {
        processPayment(paymentData);
      })
      .catch((err: any) => {
        log("❌ Erro no pagamento", {
          statusCode: err.statusCode,
          statusMessage: err.statusMessage,
        });
      });
  }, [log, processPayment]);

  // Step 8: Create the Google Pay button and append it
  const addGooglePayButton = useCallback(() => {
    const paymentsClient = paymentsClientRef.current;
    if (!paymentsClient || !buttonContainerRef.current) return;

    const button = paymentsClient.createButton({
      onClick: onGooglePayButtonClicked,
      buttonColor: "black",
      buttonType: "buy",
      buttonSizeMode: "fill",
    });

    buttonContainerRef.current.innerHTML = "";
    buttonContainerRef.current.appendChild(button);

    log("Botão Google Pay adicionado ao DOM");
  }, [log, onGooglePayButtonClicked]);

  // Step 7: Determine readiness to pay with Google Pay API
  const onGooglePayLoaded = useCallback(() => {
    // Step 6: Create a PaymentsClient instance (TEST environment)
    const paymentsClient = new google.payments.api.PaymentsClient({
      environment: "TEST",
    });
    paymentsClientRef.current = paymentsClient;

    log("SDK Google Pay carregado");

    const isReadyToPayRequest = getGoogleIsReadyToPayRequest();

    paymentsClient
      .isReadyToPay(isReadyToPayRequest)
      .then((response: any) => {
        if (response.result) {
          setIsReady(true);
          log("Google Pay está disponível neste dispositivo", response);
          addGooglePayButton();
        } else {
          log("❌ Google Pay não está disponível neste dispositivo", response);
        }
      })
      .catch((err: any) => {
        log("❌ Erro ao verificar disponibilidade do Google Pay", err);
      });
  }, [log, addGooglePayButton]);

  return (
    <div className="flex flex-col gap-4 py-6 font-sans">
      {/* Load the Google Pay API JavaScript library */}
      <Script
        src="https://pay.google.com/gp/p/js/pay.js"
        strategy="afterInteractive"
        onLoad={onGooglePayLoaded}
        onError={() => log("❌ Falha ao carregar SDK do Google Pay")}
      />

      {/* Container for the Google Pay button */}
      <div
        ref={buttonContainerRef}
        className="w-full max-w-[300px]"
        style={{ minHeight: 48 }}
      />

      {!isReady && (
        <p className="text-xs italic text-gray-500">
          Carregando Google Pay...
        </p>
      )}
    </div>
  );
};
