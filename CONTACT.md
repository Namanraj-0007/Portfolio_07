# Contact form setup

Section 07 uses EmailJS. The public settings are in `assets/js/contact.js`. Verify the template roles in the [EmailJS dashboard](https://dashboard.emailjs.com/) before publishing. The IDs alone do not identify the recipients.

| Setting | Expected value |
| --- | --- |
| Account public key | Match the browser public key in the module |
| Email service | `service_at3kuip`, connected to your sending mailbox |
| Inbox template | `template_y5am5de` |
| Visitor confirmation template | `template_kj7s16m` |

## Inbox template

Set **To Email** to your fixed inbox, currently listed as `namandraj0007@gmail.com` on the portfolio. Use the connected service address as the sender. Set **Reply To** to `{{email}}` so your reply goes to the visitor.

Suggested subject — Portfolio inquiry · {{subject}}

```text
{{name}} <{{email}}>
{{category}}
{{phone}}

{{message}}
```

## Visitor confirmation

Set **To Email** to `{{email}}`, **From Name** to Namandip Raj, and **Reply To** to your inbox. Use a fixed subject and avoid echoing the visitor's message into outgoing mail.

Suggested subject — Thanks for getting in touch

```text
Hi {{name}},

Thanks for your message. I've received it and will get back to you as soon as I can.

Namandip Raj
```

## Delivery options

By default the site sends the inbox template first, then the visitor confirmation after the first request succeeds. Leave automatic replies and linked templates off in the dashboard for this mode.

For confirmation even if the visitor closes the page immediately, use the [EmailJS linked template option](https://www.emailjs.com/docs/user-guide/auto-reply/) on the inbox template. Link the visitor template once and set `VITE_EMAILJS_LINKED_REPLY=true` in the deployment environment. Rebuild and redeploy together with the dashboard change to avoid duplicate confirmations.

The optional overrides are `VITE_EMAILJS_PUBLIC_KEY`, `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_INBOX_TEMPLATE`, and `VITE_EMAILJS_REPLY_TEMPLATE`. All Vite client settings are public. Keep mailbox passwords, app passwords and private keys out of them.

## Verification

Use a visitor address you control. Confirm that exactly one message reaches your inbox, one confirmation reaches the visitor, and Reply on the inbox message addresses the visitor. Check EmailJS Email History if either message is missing.
