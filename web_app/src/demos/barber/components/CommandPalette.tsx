import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { barberPath } from "@barber/paths";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@barber/components/ui/command";
import { useApp } from "@barber/context/AppContext";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const { members } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search members…" />
      <CommandList>
        <CommandEmpty>No members found.</CommandEmpty>
        <CommandGroup heading="Members">
          {members.slice(0, 50).map((m) => (
            <CommandItem
              key={m.id}
              value={`${m.firstName} ${m.lastName} ${m.email} ${m.phone}`}
              onSelect={() => {
                setOpen(false);
                navigate(barberPath(`/members/${m.id}`));
              }}
            >
              {m.firstName} {m.lastName}
              <span className="ml-auto text-xs text-muted-foreground">{m.tier}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
