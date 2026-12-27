"use client";

import { Camera, ImagePlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { IdentityForm } from "@/components/profile/IdentityForm";
import { ImageButton } from "@/components/profile/ImageButton";
import { removeImage, useMedia } from "@/lib/media";
import type { UserProfile } from "@/types/profile";

const overlay = "cursor-pointer rounded-full bg-black/55 p-2.5 text-white backdrop-blur transition-transform hover:scale-105 motion-reduce:transform-none";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => Array.from(word)[0]).join("").toUpperCase();
}

export function ProfileHeader({ profile }: { profile: UserProfile }) {
  const { avatar, banner, error } = useMedia();
  const [editing, setEditing] = useState(false);

  return (
    <section aria-label="Identité" className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative h-36 bg-linear-to-br from-accent/45 via-accent/15 to-surface sm:h-52">
        {banner && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={banner} alt="Bannière du profil" className="size-full object-cover" />
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          <ImageButton kind="banner" label="Changer la bannière" className={overlay}>
            <ImagePlus className="size-4" />
          </ImageButton>
          {banner && (
            <button type="button" aria-label="Retirer la bannière" title="Retirer la bannière" onClick={() => void removeImage("banner")} className={overlay}>
              <Trash2 className="size-4" />
            </button>
          )}
        </div>
      </div>

      <div className="px-5 pb-6 text-center">
        <div className="relative mx-auto -mt-14 size-28">
          <div className="flex size-full items-center justify-center overflow-hidden rounded-full border-4 border-surface bg-accent font-serif text-3xl font-semibold text-background shadow-lg">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatar} alt="Photo de profil" className="size-full object-cover" />
            ) : (
              <span aria-hidden>{initials(profile.name)}</span>
            )}
          </div>
          <ImageButton kind="avatar" label="Changer la photo" className={`${overlay} absolute -right-1 bottom-0`}>
            <Camera className="size-4" />
          </ImageButton>
        </div>
        {avatar && (
          <button type="button" onClick={() => void removeImage("avatar")} className="mt-2 cursor-pointer text-xs text-muted underline">
            Retirer la photo
          </button>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-red-500">{error}</p>}

        {editing ? (
          <IdentityForm profile={profile} onDone={() => setEditing(false)} />
        ) : (
          <button type="button" onClick={() => setEditing(true)} aria-label="Modifier le profil" className="group mx-auto mt-3 block max-w-md cursor-pointer rounded-2xl px-4 py-2 break-words transition-colors hover:bg-accent/10">
            <span className="flex items-center justify-center gap-2 font-serif text-2xl font-semibold">
              {profile.name}
              <Pencil className="size-4 text-muted group-hover:text-accent" />
            </span>
            <span className="mt-1 block text-muted">{profile.bio || "Ajoutez quelques mots sur vos lectures."}</span>
            {profile.readingGoalPerYear && (
              <span className="mt-2 block text-sm text-accent">Envie de lire {profile.readingGoalPerYear} livres cette année</span>
            )}
          </button>
        )}
      </div>
    </section>
  );
}