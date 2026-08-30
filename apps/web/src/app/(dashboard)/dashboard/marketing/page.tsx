'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { ApiError, api, fetcher } from '@/lib/api';
import type { Campaign, GiftCard } from '@/lib/types';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  LoadingRows,
  Modal,
  Select,
  Table,
  Tabs,
  Td,
  Textarea,
  Th,
  notify,
  statusTone,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { StatTile } from '@/components/dashboard/widgets';
import { centsFromInput, formatCurrency, formatDate, formatNumber, humanize } from '@/lib/utils';

const AUDIENCES = [
  ['ALL', 'Everyone opted in'],
  ['LOYALTY', 'Loyalty members'],
  ['LAPSED', 'Lapsed — 60+ days'],
  ['NEW', 'First-time guests'],
  ['TOP_SPENDERS', 'Top spenders'],
];

export default function MarketingPage() {
  const [tab, setTab] = useState<'campaigns' | 'giftcards'>('campaigns');
  const { data: campaigns, isLoading, mutate } = useSWR<Campaign[]>('/marketing/campaigns', fetcher);
  const { data: giftCards, mutate: mutateCards } = useSWR<GiftCard[]>('/marketing/gift-cards', fetcher);

  const [editing, setEditing] = useState<Campaign | null>(null);
  const [creating, setCreating] = useState(false);
  const [issuing, setIssuing] = useState(false);

  const totals = (campaigns ?? []).reduce(
    (acc, c) => ({
      sent: acc.sent + c.recipients,
      opens: acc.opens + c.opens,
      clicks: acc.clicks + c.clicks,
      revenue: acc.revenue + c.revenueCents,
    }),
    { sent: 0, opens: 0, clicks: 0, revenue: 0 },
  );

  async function send(campaign: Campaign) {
    try {
      await api.post(`/marketing/campaigns/${campaign.id}/send`);
      notify(`“${campaign.name}” sent`);
      void mutate();
    } catch (caught) {
      notify(caught instanceof ApiError ? caught.message : 'Could not send the campaign', 'danger');
    }
  }

  return (
    <>
      <PageHeader
        title="Marketing"
        description="Campaigns built from real order history, plus gift cards."
        actions={
          <Button
            icon={<Icon.Plus size={16} />}
            onClick={() => (tab === 'campaigns' ? setCreating(true) : setIssuing(true))}
          >
            {tab === 'campaigns' ? 'New campaign' : 'Issue gift card'}
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Messages sent" value={formatNumber(totals.sent)} icon={<Icon.Mail size={18} />} />
        <StatTile
          label="Open rate"
          value={totals.sent ? `${Math.round((totals.opens / totals.sent) * 100)}%` : '—'}
          hint={`${formatNumber(totals.opens)} opens`}
          icon={<Icon.Bell size={18} />}
        />
        <StatTile
          label="Click rate"
          value={totals.opens ? `${Math.round((totals.clicks / totals.opens) * 100)}%` : '—'}
          hint={`${formatNumber(totals.clicks)} clicks`}
          icon={<Icon.Bolt size={18} />}
        />
        <StatTile label="Attributed revenue" value={formatCurrency(totals.revenue)} icon={<Icon.Card size={18} />} />
      </div>

      <Tabs
        className="mb-4"
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'campaigns', label: 'Campaigns', count: campaigns?.length },
          { value: 'giftcards', label: 'Gift cards', count: giftCards?.length },
        ]}
      />

      {tab === 'campaigns' ? (
        <Card padded={false}>
          {isLoading ? (
            <LoadingRows rows={5} />
          ) : !campaigns || campaigns.length === 0 ? (
            <EmptyState
              title="No campaigns yet"
              description="Build an audience from your guest list and send them something worth opening."
              icon={<Icon.Megaphone size={34} />}
              action={<Button onClick={() => setCreating(true)}>Create a campaign</Button>}
            />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Campaign</Th>
                  <Th>Channel</Th>
                  <Th>Audience</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Sent</Th>
                  <Th className="text-right">Opens</Th>
                  <Th className="text-right">Revenue</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign) => (
                  <tr key={campaign.id} className="transition-colors hover:bg-ink-50">
                    <Td primary label="Campaign">
                      <span className="block text-[13px] font-bold text-ink-950">{campaign.name}</span>
                      {campaign.subject && (
                        <span className="block truncate text-[12px] text-ink-500">{campaign.subject}</span>
                      )}
                    </Td>
                    <Td label="Channel" className="text-[13px]">{campaign.channel}</Td>
                    <Td label="Audience" className="text-[13px]">{humanize(campaign.audience)}</Td>
                    <Td label="Status"><Badge tone={statusTone(campaign.status)}>{humanize(campaign.status)}</Badge></Td>
                    <Td label="Sent" className="text-right text-[13px]">{formatNumber(campaign.recipients)}</Td>
                    <Td label="Opens" className="text-right text-[13px]">
                      {formatNumber(campaign.opens)}
                      {campaign.recipients > 0 && (
                        <span className="ml-1 text-[12px] text-ink-500">
                          {Math.round((campaign.opens / campaign.recipients) * 100)}%
                        </span>
                      )}
                    </Td>
                    <Td label="Revenue" className="text-right text-[13px] font-bold text-ink-950">
                      {formatCurrency(campaign.revenueCents)}
                    </Td>
                    <Td className="text-right">
                      <div className="flex justify-end gap-1">
                        {!campaign.sentAt && (
                          <Button size="sm" variant="outline" onClick={() => void send(campaign)}>
                            Send
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditing(campaign)}
                          icon={<Icon.Edit size={15} />}
                          aria-label={`Edit ${campaign.name}`}
                        />
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      ) : (
        <Card padded={false}>
          {!giftCards ? (
            <LoadingRows rows={4} />
          ) : giftCards.length === 0 ? (
            <EmptyState
              title="No gift cards issued"
              description="Issue one from here, or sell them at the terminal."
              icon={<Icon.Card size={34} />}
              action={<Button onClick={() => setIssuing(true)}>Issue a gift card</Button>}
            />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Code</Th>
                  <Th>Guest</Th>
                  <Th className="text-right">Balance</Th>
                  <Th className="text-right">Issued for</Th>
                  <Th>Status</Th>
                  <Th>Created</Th>
                </tr>
              </thead>
              <tbody>
                {giftCards.map((card) => (
                  <tr key={card.id} className="transition-colors hover:bg-ink-50">
                    <Td primary label="Code" className="font-mono text-[12px] font-bold text-ink-950">{card.code}</Td>
                    <Td label="Guest" className="text-[13px]">
                      {card.customer ? `${card.customer.firstName} ${card.customer.lastName}` : '—'}
                    </Td>
                    <Td label="Balance" className="text-right text-[13px] font-bold text-ink-950">
                      {formatCurrency(card.balanceCents)}
                    </Td>
                    <Td label="Issued for" className="text-right text-[13px] text-ink-500">{formatCurrency(card.initialCents)}</Td>
                    <Td label="Status">
                      <Badge tone={card.balanceCents > 0 ? 'success' : 'neutral'}>
                        {card.balanceCents > 0 ? 'Active' : 'Spent'}
                      </Badge>
                    </Td>
                    <Td label="Created" className="whitespace-nowrap text-[12px] text-ink-500">{formatDate(card.createdAt)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      )}

      {(creating || editing) && (
        <CampaignModal
          campaign={editing ?? undefined}
          onClose={() => { setCreating(false); setEditing(null); }}
          onSaved={() => { setCreating(false); setEditing(null); void mutate(); }}
        />
      )}

      {issuing && (
        <GiftCardModal onClose={() => setIssuing(false)} onSaved={() => { setIssuing(false); void mutateCards(); }} />
      )}
    </>
  );
}

function CampaignModal({
  campaign,
  onClose,
  onSaved,
}: {
  campaign?: Campaign;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: campaign?.name ?? '',
    channel: campaign?.channel ?? 'EMAIL',
    subject: campaign?.subject ?? '',
    body: campaign?.body ?? '',
    audience: campaign?.audience ?? 'ALL',
    status: campaign?.status ?? 'DRAFT',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    setBusy(true);
    setError('');
    const body = {
      name: form.name.trim(),
      channel: form.channel,
      subject: form.subject.trim() || null,
      body: form.body.trim() || null,
      audience: form.audience,
      status: form.status,
    };
    try {
      if (campaign) await api.patch(`/marketing/campaigns/${campaign.id}`, body);
      else await api.post('/marketing/campaigns', body);
      notify(campaign ? 'Campaign updated' : `“${body.name}” created`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save the campaign');
      setBusy(false);
    }
  }

  async function remove() {
    if (!campaign) return;
    setBusy(true);
    try {
      await api.delete(`/marketing/campaigns/${campaign.id}`);
      notify('Campaign deleted');
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not delete the campaign');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={campaign ? `Edit ${campaign.name}` : 'New campaign'}
      footer={
        <>
          {campaign && (
            <Button variant="danger" onClick={remove} loading={busy} className="mr-auto">Delete</Button>
          )}
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!form.name.trim()} onClick={submit}>Save</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <Field label="Campaign name" required>
          <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Fall menu launch" autoFocus />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Channel">
            <Select value={form.channel} onChange={(e) => set('channel', e.target.value)}>
              <option value="EMAIL">Email</option>
              <option value="SMS">SMS</option>
              <option value="PUSH">Push</option>
            </Select>
          </Field>
          <Field label="Audience">
            <Select value={form.audience} onChange={(e) => set('audience', e.target.value)}>
              {AUDIENCES.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </Field>
        </div>

        {form.channel === 'EMAIL' && (
          <Field label="Subject line" hint="The single biggest lever on open rate.">
            <Input value={form.subject} onChange={(e) => set('subject', e.target.value)} placeholder="The fall menu is here" />
          </Field>
        )}

        <Field label="Message">
          <Textarea
            rows={5}
            value={form.body}
            onChange={(e) => set('body', e.target.value)}
            placeholder="Twelve new dishes, one short season. Book your table."
          />
        </Field>

        <Field label="Status">
          <Select value={form.status} onChange={(e) => set('status', e.target.value)}>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
          </Select>
        </Field>
      </div>
    </Modal>
  );
}

function GiftCardModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [amount, setAmount] = useState('25.00');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    try {
      const card = await api.post<GiftCard>('/marketing/gift-cards', {
        amountCents: centsFromInput(amount),
      });
      notify(`Gift card ${card.code} issued`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not issue the gift card');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Issue a gift card"
      description="A code is generated and redeemable at the terminal or online."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} onClick={submit}>Issue card</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <Field label="Amount">
        <Input prefix="$" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
      </Field>
      <div className="mt-3 flex flex-wrap gap-2">
        {[25, 50, 75, 100, 250].map((preset) => (
          <Button key={preset} size="sm" variant="outline" onClick={() => setAmount(`${preset}.00`)}>
            ${preset}
          </Button>
        ))}
      </div>
    </Modal>
  );
}
