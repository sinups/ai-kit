"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button, Stack } from "@mantine/core";
import { IconAddressBook, IconBook, IconFileTypePdf, IconMail } from "@tabler/icons-react";
import {
  ExtractionSourceMap,
  type ExtractionField,
  type ExtractionSourceDocument,
} from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, ResultBlock, noop } from "@/app/components/previews/frames";

const INVOICE: ExtractionSourceDocument = {
  title: "Invoice INV-20418 – November retainer",
  meta: "billing@northwind.example · Nov 30",
  text: "Hi team,\n\nplease find attached invoice INV-20418 for the November retainer. The total due is $4,280.00, payable by December 15, 2026 by bank transfer to the account ending in 7731.\n\nThanks,\nMara Lindqvist – Northwind Studio",
};

const GMAIL = { name: "Gmail", description: "Input", icon: <IconMail /> };
const EXTRACTOR = { name: "Field extractor", description: "Typed output" };

const INVOICE_FIELDS: ExtractionField[] = [
  { id: "vendor", key: "vendor", type: "string", value: "Northwind Studio", quote: "Northwind Studio" },
  { id: "invoice_no", key: "invoice_no", type: "string", value: "INV-20418", quote: "invoice INV-20418" },
  { id: "amount", key: "amount", type: "number", value: "4280.00", quote: "$4,280.00" },
  { id: "due_date", key: "due_date", type: "date", value: "2026-12-15", quote: "December 15, 2026" },
  { id: "account_last4", key: "account_last4", type: "string", value: "7731", quote: "ending in 7731" },
  {
    id: "vendor_id",
    key: "vendor_id",
    type: "string",
    value: "V-1182",
    from: { name: "Books", icon: <IconBook />, detail: "books.find_vendor(\"Northwind Studio\") → V-1182" },
  },
  { id: "po_number", key: "po_number", type: "string" },
];

const CONTRACT: ExtractionSourceDocument = {
  title: "Master services agreement – §4 Term and fees",
  meta: "Page 2 of 14",
  text: "4.1 This Agreement starts on January 1, 2027 and runs for an initial term of 24 months.\n4.2 Either party may end it with 60 days' written notice.\n4.3 Fees rise by no more than 5% per year, on each anniversary of the start date.",
};

const CONTRACT_FIELDS: ExtractionField[] = [
  { id: "start_date", key: "start_date", type: "date", value: "2027-01-01", quote: "January 1, 2027" },
  { id: "term_months", key: "term_months", type: "number", value: 24, quote: "24 months" },
  { id: "notice_days", key: "notice_days", type: "number", value: 60, quote: "60 days'" },
  { id: "fee_cap_pct", key: "fee_cap_pct", type: "number", value: 5, quote: "5% per year" },
  {
    id: "account_id",
    key: "account_id",
    type: "string",
    value: "ACME-0042",
    from: { name: "CRM", icon: <IconAddressBook />, detail: "crm.find_account(\"Acme\") → ACME-0042" },
  },
  { id: "auto_renews", key: "auto_renews", type: "boolean" },
];

const ORDER: ExtractionSourceDocument = {
  title: "#orders – Priya",
  meta: "Slack · 10:42",
  text: "Can we get 40 more of the oak desk frames (SKU DF-OAK-120) to the Leeds studio by Friday? Same price as last time is fine.",
};

const ORDER_FIELDS: ExtractionField[] = [
  { id: "quantity", key: "quantity", type: "number", value: 40, quote: "40 more of the oak desk frames" },
  { id: "product", key: "product", type: "string", value: "Oak desk frame", quote: "oak desk frames" },
  { id: "sku", key: "sku", type: "string", value: "DF-OAK-120", quote: "DF-OAK-120" },
  { id: "ship_to", key: "ship_to", type: "string", value: "Leeds studio", quote: "Leeds studio" },
  { id: "deliver_by", key: "deliver_by", type: "date", value: "2026-12-11", correctedValue: "2026-12-12", quote: "Friday" },
  { id: "unit_price", key: "unit_price", type: "number" },
];

const LONG: ExtractionSourceDocument = {
  title: "Support ticket #8812",
  meta: "Zendesk · opened 2 days ago",
  text: [
    "Hello,",
    "We have been on the Team plan since March and everything worked until last week.",
    "On Monday our nightly export started failing with a timeout after about 40 minutes. We tried smaller date ranges and the same thing happens.",
    "Nothing changed on our side as far as we can tell. The export job is called nightly-ledger and runs from our EU workspace.",
    "This is blocking our finance close, which is due on the 28th.",
    "Could someone look at it today? Our account number is 55-1290 and the admin on our side is Jonas Weber.",
    "Thanks,",
    "Lena Hart, Operations lead at Northwind Logistics",
  ].join("\n\n"),
};

const LONG_FIELDS: ExtractionField[] = [
  { id: "plan", key: "plan", type: "string", value: "Team", quote: "Team plan" },
  { id: "job", key: "job_name", type: "string", value: "nightly-ledger", quote: "nightly-ledger" },
  { id: "region", key: "region", type: "string", value: "EU", quote: "EU workspace" },
  { id: "deadline", key: "deadline", type: "date", value: "2026-12-28", quote: "due on the 28th" },
  { id: "account", key: "account_no", type: "string", value: "55-1290", quote: "55-1290" },
  { id: "reporter", key: "reporter", type: "string", value: "Lena Hart", quote: "Lena Hart" },
];

function useFill(fields: ExtractionField[], run: number) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    setCount(0);
    const timers = fields.map((_, i) => window.setTimeout(() => setCount(i + 1), 500 + i * 420));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [fields, run]);
  const shown = fields.map((field, i) => (i < count ? field : { ...field, pending: true }));
  return { fields: shown, status: count >= fields.length ? ("done" as const) : ("reading" as const) };
}

function LiveInvoice() {
  const [run, setRun] = useState(0);
  const { fields, status } = useFill(INVOICE_FIELDS, run);
  return (
    <Stack gap="sm">
      <PreviewControls justify="flex-end">
        <Button size="xs" variant="default" onClick={() => setRun((n) => n + 1)}>
          Replay
        </Button>
      </PreviewControls>
      <ExtractionSourceMap input={INVOICE} fields={fields} status={status} source={GMAIL} extractor={EXTRACTOR} />
    </Stack>
  );
}

function PickedAndCorrected() {
  const [picked, setPicked] = useState<string | null>("deliver_by");
  return (
    <Stack gap="sm">
      <ExtractionSourceMap
        input={ORDER}
        fields={ORDER_FIELDS}
        source={{ name: "Slack", description: "Input" }}
        extractor={EXTRACTOR}
        selectedFieldId={picked}
        onSelectedFieldChange={setPicked}
      />
      <ResultBlock value={{ selectedFieldId: picked }} />
    </Stack>
  );
}

export function renderNewSourceMapPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ExtractionSourceMap":
      return <LiveInvoice />;
    case "ExtractionSourceMap/lookup":
      return (
        <ExtractionSourceMap
          input={CONTRACT}
          fields={CONTRACT_FIELDS}
          source={{ name: "Acme_MSA_v3.pdf", description: "Input", icon: <IconFileTypePdf /> }}
          extractor={EXTRACTOR}
        />
      );
    case "ExtractionSourceMap/picked":
      return <PickedAndCorrected />;
    case "ExtractionSourceMap/reading":
      return (
        <ExtractionSourceMap
          input={INVOICE}
          fields={INVOICE_FIELDS.map((field, i) => (i < 3 ? field : { ...field, pending: true }))}
          status="reading"
          source={GMAIL}
          extractor={EXTRACTOR}
        />
      );
    case "ExtractionSourceMap/long":
      return (
        <ExtractionSourceMap
          input={LONG}
          fields={LONG_FIELDS}
          source={{ name: "Zendesk", description: "Input" }}
          extractor={EXTRACTOR}
          defaultSelectedFieldId="reporter"
        />
      );
    case "ExtractionSourceMap/narrow":
      return (
        <NarrowFrame>
          <ExtractionSourceMap input={INVOICE} fields={INVOICE_FIELDS} source={GMAIL} extractor={EXTRACTOR} />
        </NarrowFrame>
      );
    case "ExtractionSourceMap/states":
      return (
        <Stack gap="lg">
          <ExtractionSourceMap input={INVOICE} fields={[]} source={GMAIL} extractor={EXTRACTOR} loading />
          <ExtractionSourceMap
            input={INVOICE}
            fields={INVOICE_FIELDS}
            source={GMAIL}
            extractor={EXTRACTOR}
            error="The extractor timed out after 30 seconds."
            onRetry={noop}
          />
          <ExtractionSourceMap input={{ text: "" }} fields={[]} source={GMAIL} extractor={EXTRACTOR} />
        </Stack>
      );
    default:
      return undefined;
  }
}
