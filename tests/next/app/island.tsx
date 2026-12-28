"use client";
import { useState } from 'react';
import { Button } from '@fayegram-ai/faye-ui/controls/button';
import { Modal } from '@fayegram-ai/faye-ui/overlays/modal';
import { TextField } from '@fayegram-ai/faye-ui/controls/text-field';
export function ClientIsland() { const [open, setOpen] = useState(false); return <><Button onClick={() => setOpen(true)}>Open client island</Button><Modal open={open} onOpenChange={setOpen} title="Edit your profile"><TextField label="Name" defaultValue="Faye"/></Modal></>; }
