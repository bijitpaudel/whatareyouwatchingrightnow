create table checkins (
  device_id text primary key,
  item_key text not null,
  item jsonb not null,
  started_at bigint not null,
  expires_at bigint not null
);
create index on checkins (expires_at);
