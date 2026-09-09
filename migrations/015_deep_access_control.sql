-- Migration 015: Deep Access Control & Permission Matrix
-- Standardize permissions_json to contain both allowed_views and fine-grained permissions

UPDATE users 
SET permissions_json = '{"allowed_views":["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions","users"],"permissions":["*"]}'
WHERE role = 'admin' AND (permissions_json IS NULL OR permissions_json LIKE '[%');

UPDATE users 
SET permissions_json = '{"allowed_views":["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"],"permissions":["assets:view","assets:create","assets:edit","assets:mount","assets:lifecycle","inventory:view","inventory:create","inventory:edit","inventory:adjust","inventory:view_cost","locations:view","locations:create","locations:edit","procurement:view","procurement:create","procurement:approve","procurement:cancel","procurement:receive","logistics:view","logistics:transfer","logistics:putaway","audits:view","audits:create","audits:scan","audits:reconcile","audits:finalize","vendors:view","vendors:create","vendors:edit","users:view","system:export","system:logs"]}'
WHERE role = 'manager' AND (permissions_json IS NULL OR permissions_json LIKE '[%');

UPDATE users 
SET permissions_json = '{"allowed_views":["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"],"permissions":["assets:view","assets:create","assets:edit","assets:mount","inventory:view","inventory:create","inventory:edit","inventory:adjust","locations:view","procurement:view","procurement:create","procurement:receive","logistics:view","logistics:transfer","logistics:putaway","audits:view","audits:create","audits:scan","vendors:view","users:view","system:export"]}'
WHERE role = 'operator' AND (permissions_json IS NULL OR permissions_json LIKE '[%');

UPDATE users 
SET permissions_json = '{"allowed_views":["dashboard","locations","categories","catalog","assets","inventory","procurement","vendors","po-staging","staging-intake","scanner","audits","dispatch","transactions"],"permissions":["assets:view","inventory:view","locations:view","procurement:view","logistics:view","audits:view","vendors:view","system:export"]}'
WHERE role = 'viewer' AND (permissions_json IS NULL OR permissions_json LIKE '[%');
