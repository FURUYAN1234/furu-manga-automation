# Save One X Post as a Draft in Buffer

Only this chapter is an optional hands-on exercise. Do not include it in scheduled automation prompts, and note that the practice program does not connect to Buffer. Saving a draft stores content externally and may be visible to members of the same organization. Choose only original images and text that are safe to publish.

At each stage, track the **case (organization and X channel)**, **adopted revision (text, link, and single image version)**, and **verification conditions (read-only scope, draft-only mode, no duplicate entry)** separately. If the content or destination changes, redo only the affected checks, and record **one concrete next step** whenever you pause. Never report an unseen screen or unexecuted action as complete.

## 1. Get Help with Initial Sign-Up

> Guide me step by step, matching my current screen, to create an account on the [official Buffer site](https://buffer.com/) and connect one X account I want to use. Do not guess or operate on screens you cannot see; ask me to confirm whenever something is not visible. If I already have an account, use the existing one. I will handle login, authentication, reviewing terms of service, and approving permissions on the official screens myself. Do not ask for passwords or verification codes, and do not select paid options or publish posts.

- Select the organization to use in Buffer and open [Channels](https://publish.buffer.com/settings/channels). If the target X account is already listed, no addition is needed.
- If it is not connected, first check which X account is logged into your browser, then select X/Twitter from Channels. Verify the account name and permissions before authorizing the connection, and stop if they do not match. After connecting, verify the listing in Channels.
- Check [Buffer's X connection guide](https://support.buffer.com/en-us/articles/using-xtwitter-with-buffer-nA84XnWtuU) and the limits of your plan. Personal Facebook profiles are outside the scope of this procedure.

## 2. Check What the AI Can Access

Open [Buffer's official MCP connection guide](https://developers.buffer.com/guides/integrations/mcp.html) in a supported AI client. This is an external connection separate from the manga app's local MCP. In a supported client's integration settings, select or register the official server `https://mcp.buffer.com/mcp` and connect through the official authorization screen. Keep pre-write approval enabled, and never paste secrets into chat or save them in Git.

> I authorize read-only access only. Check these three items separately from actual tool results—and mark anything unconfirmed as unverified: whether my target X account is connected in Buffer, whether a draft-only save function is available, and whether an image can be attached. Do not display personal names, email addresses, internal IDs, other channels, or credentials. Do not upload images, save drafts, schedule, or post yet.

If the account is not connected or permissions are insufficient, stop after reviewing the promotional copy in Step 3. Even when authorized, never use any function that cannot distinguish saving a draft from posting normally.

## 3. Write Promotional Copy Without Spoiling the Punchline

> Compare the publishable original comic I provide with this teaser: "On a rainy day, a shop clerk sprints down the shopping arcade. Something looks strange about how they're holding their umbrella." If it explains the final panel, give me one alternative that hides that reveal. If you cannot read the image, do not guess—tell me so directly. Use only the work title, author name, AI usage disclosure, and required links that I have verified. Do not register the image externally; display the draft and **one concrete next step** here and stop.

## 4. Save Only the One Verified Draft

> The save destination is only the single X channel in the organization I specified. Present the body text, link, single adopted image, save destination, and draft-only mode together, and do not write anything until I explicitly approve saving this exact content as a Buffer draft. If the text, image, link, or destination changes after approval, redo only the affected checks and confirm approval again before proceeding. After approval, reconcile drafts, scheduled posts, and published posts first; only if you confirm the post is absent, save one copy of the approved text and image as a draft in Buffer. Do not edit or delete existing items, schedule, publish, or forward to other platforms. Abort if read access is insufficient, the save outcome is unknown, or the action cannot be restricted to drafts—do not retry automatically, and tell me where to check along with **one concrete next step**.

In the [official API draft example](https://developers.buffer.com/examples/create-draft-post.html), `createPost` explicitly sets `saveToDraft: true`. Confirm that your integration provides the same draft flag, and stop if the pre-execution confirmation screen does not clearly indicate a draft save. Simply omitting a scheduled time does not make a post a draft.

After saving, open Drafts for the target X channel in Buffer and verify directly that there is exactly one entry whose image, text, and link match the adopted revision. If you used the API, also verify that the returned `status` is `draft`, and confirm the same post is not in the Scheduled queue to finish. If the outcome is unknown, do not repeat the save—reconcile Drafts, Scheduled, and Sent/Published instead.

Return to [Terms of Use and Rights Checklist](../../SERVICES.md).
