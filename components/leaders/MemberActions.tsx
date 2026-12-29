"use client";
/* The leader's controls on one member row: change role and remove account, each behind a confirmation dialog.
   Renders four table cells: role, joined, last active, remove. The server action and the database decide. */
import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { changeRole, removeAccount, retryPhotoCleanup, type ActionState } from "@/app/leaders/actions";
import { assignableRoles, REMOVE_REASONS, ROLE_LABEL, roleChangeBlocked, type Member, type Role } from "@/lib/leaders";

const withArticle = (r: Role) => `${r === "admin" ? "an" : "a"} ${ROLE_LABEL[r]}`;
const ROLE_MEANS: Record<Role, string> = {
  member: "Members see their own dashboard only.",
  admin: "Admins can see every member's details and write announcements and learnings. They need the authenticator app set up in their profile.",
  leader: "Community Leaders can change roles and remove accounts. They need the authenticator app set up in their profile.",
  super_admin: "Super admins can do everything a Community Leader can, and they alone open or close pages and give or take away the Community Leader and Super admin roles. They need the authenticator app set up in their profile.",
};

export function MemberActions({ member, isSelf, viewerRole, superCount, joined, lastActive }: {
  member: Member; isSelf: boolean; viewerRole: Role; superCount: number; joined: string; lastActive: string;
}) {
  const uid = useId();
  const [role, setRole] = useState<Role>(member.role);
  const roleDlg = useRef<HTMLDialogElement>(null);
  const removeDlg = useRef<HTMLDialogElement>(null);
  const [roleState, roleAction, rolePending] = useActionState<ActionState, FormData>(changeRole, null);
  const [rmState, rmAction, rmPending] = useActionState<ActionState, FormData>(removeAccount, null);
  const [retryState, retryAction, retryPending] = useActionState<ActionState, FormData>(retryPhotoCleanup, null);
  const photosLeft = retryState ? retryState.photosLeft : rmState?.photosLeft;

  useEffect(() => { if (roleState?.ok) roleDlg.current?.close(); }, [roleState]);
  useEffect(() => { if (rmState?.ok) removeDlg.current?.close(); }, [rmState]);

  const choices = assignableRoles(viewerRole, member.role);
  const locked = choices.length === 0;
  const blocked = role === member.role ? null : roleChangeBlocked(member.role, role, viewerRole, superCount);
  const name = member.fullName;

  return (
    <>
      <td>
        {locked ? (
          <p className="ld-hint"><b>{ROLE_LABEL[member.role]}</b><br />Only a Super admin can change this role.</p>
        ) : (
        <div className="ld-role">
          <label className="sr-only" htmlFor={`${uid}-role`}>Role for {name}</label>
          <select id={`${uid}-role`} value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {(choices.includes(member.role) ? choices : [member.role, ...choices]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
          <button type="button" className="btn btn-ghost ld-btn" disabled={role === member.role || !!blocked}
            onClick={() => roleDlg.current?.showModal()} aria-describedby={blocked ? `${uid}-blocked` : undefined}>
            Change<span className="sr-only"> role for {name}</span>
          </button>
        </div>
        )}
        {blocked && <p id={`${uid}-blocked`} className="ld-hint">{blocked}</p>}
        {roleState?.ok && <p className="ld-ok" role="status">{roleState.message}</p>}

        <dialog ref={roleDlg} className="ld-dialog" aria-labelledby={`${uid}-rh`}>
          <form action={roleAction}>
            <h3 id={`${uid}-rh`}>Make {name} {withArticle(role)}?</h3>
            <p>{name} is {withArticle(member.role)} now. {ROLE_MEANS[role]}</p>
            <input type="hidden" name="userId" value={member.id} />
            <input type="hidden" name="role" value={role} />
            <input type="hidden" name="name" value={name} />
            {roleState && !roleState.ok && <p className="ld-error" role="alert">{roleState.message}</p>}
            <div className="ld-dlg-actions">
              <button type="button" className="btn btn-ghost ld-btn" onClick={() => roleDlg.current?.close()}>Cancel</button>
              <button type="submit" className="btn btn-hero ld-btn" disabled={rolePending}>
                {rolePending ? "Changing…" : `Yes, make them ${withArticle(role)}`}
              </button>
            </div>
          </form>
        </dialog>
      </td>
      <td>{joined}</td>
      <td>{lastActive}</td>
      <td>
        {isSelf ? (
          <p className="ld-hint">This is you. To delete your account, go to <Link href="/dashboard/profile" className="ld-link">Profile</Link> and choose Delete account.</p>
        ) : member.role !== "member" ? (
          <p className="ld-hint">To remove this account, change their role to Member first.</p>
        ) : (
          <>
            <button type="button" className="btn btn-ghost ld-btn ld-danger" onClick={() => removeDlg.current?.showModal()}>
              Remove<span className="sr-only"> {name}&apos;s account</span>
            </button>
            {rmState?.ok && !retryState && <p className={rmState.photosLeft ? "ld-error" : "ld-ok"} role="status">{rmState.message}</p>}
            {retryState && <p className={retryState.ok ? "ld-ok" : "ld-error"} role="status">{retryState.message}</p>}
            {photosLeft && (
              <form action={retryAction}>
                <input type="hidden" name="userId" value={photosLeft} />
                <button type="submit" className="btn btn-ghost ld-btn" disabled={retryPending}>{retryPending ? "Trying…" : "Try deleting the photos again"}</button>
              </form>
            )}
            <dialog ref={removeDlg} className="ld-dialog" aria-labelledby={`${uid}-xh`}>
              <form action={rmAction}>
                <h3 id={`${uid}-xh`}>Remove {name}&apos;s account?</h3>
                <p>This removes {name}{member.username ? ` (@${member.username})` : ""} from the community. It can&apos;t be undone.</p>
                <input type="hidden" name="userId" value={member.id} />
                <input type="hidden" name="name" value={name} />
                <label className="ld-field" htmlFor={`${uid}-reason`}>Why are you removing this account?</label>
                <select id={`${uid}-reason`} name="reason" required defaultValue="" className="ld-field-select">
                  <option value="" disabled>Choose a reason</option>
                  {REMOVE_REASONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                {rmState && !rmState.ok && <p className="ld-error" role="alert">{rmState.message}</p>}
                <div className="ld-dlg-actions">
                  <button type="button" className="btn btn-ghost ld-btn" onClick={() => removeDlg.current?.close()}>Cancel</button>
                  <button type="submit" className="btn btn-hero ld-btn ld-danger-solid" disabled={rmPending}>
                    {rmPending ? "Removing…" : "Remove account"}
                  </button>
                </div>
              </form>
            </dialog>
          </>
        )}
      </td>
    </>
  );
}
