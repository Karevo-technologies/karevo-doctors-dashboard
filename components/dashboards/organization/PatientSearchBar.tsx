"use client";

import { useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/ui/input";

const KID_PATTERN = /^KV-\d{4}-\d{4}-\d{4}$/i;

interface PatientSearchBarProps {
  onSearch: (kidNumber: string) => void;
  loading: boolean;
}

// Search input for finding a patient by K-ID number, with inline format validation
export function PatientSearchBar({ onSearch, loading }: PatientSearchBarProps) {
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);

  const isValid = KID_PATTERN.test(value.trim());

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onSearch(value.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <div className="flex-1">
        <div className="relative">
          <HugeiconsIcon
            icon={Search01Icon}
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Karevo ID, e.g. KV-1234-5678-9012"
            aria-label="Karevo ID"
            aria-invalid={touched && !isValid}
            className="pl-11"
          />
        </div>
        {touched && !isValid && (
          <p className="mt-1.5 ml-1 text-13 text-danger">
            Enter a valid Karevo ID in the format KV-XXXX-XXXX-XXXX
          </p>
        )}
      </div>
      <Button type="submit" loading={loading} className="h-12 px-6">
        <HugeiconsIcon icon={Search01Icon} size={16} />
        Search
      </Button>
    </form>
  );
}
