'use client';
import { OTPField as Base } from '@base-ui/react/otp-field';
import { styledPart } from '@fayegram-ai/provider/parts';
import './otp-field.css';
export const OTPField = { Root: styledPart(Base.Root, 'otp-field', 'root'), Input: styledPart(Base.Input, 'otp-field', 'input'), Separator: styledPart(Base.Separator, 'otp-field', 'separator') } as const;
