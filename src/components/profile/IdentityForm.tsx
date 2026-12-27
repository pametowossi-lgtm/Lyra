"use client";

import { useState, type FormEvent } from "react";
import { updateProfile } from "@/lib/profile";
import type { UserProfile } from "@/types/profile";

const field = "mt-1 w-full rounded-xl border border-line bg-background px-3 py-2 font-normal";

export function IdentityForm({ profile, onDone }: { profile: UserProfile; onDone: () => void }) {
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [goal, setGoal] = useState(profile.readingGoalPerYear?.toString() ?? "");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const saved = await updateProfile({
      name: name.trim() || "Lecteur",
      bio: bio.trim(),
      readingGoalPerYear: goal ? Number(goal) : undefined,
    });
    if (saved) onDone();
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-4 max-w-md space-y-3 text-left">
      <label className="block text-sm font-semibold">
        Pseudo
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className={field} />
      </label>
      <label className="block text-sm font-semibold">
        Bio
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={200} rows={3} className={field} />
      </label>
      <label className="block text-sm font-semibold">
        Envie de lecture par an (facultatif)
        <input type="number" min={1} max={365} step={1} value={goal} onChange={(e) => setGoal(e.target.value)} className={field} />
      </label>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onDone} className="cursor-pointer rounded-full border border-line px-4 py-2 font-semibold">Annuler</button>
        <button type="submit" className="cursor-pointer rounded-full bg-accent px-4 py-2 font-semibold text-background">Enregistrer</button>
      </div>
    </form>
  );
}